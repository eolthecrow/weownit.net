"""Produce a candidate article from approved copy and inspectable source evidence."""
from datetime import date
from email.utils import parsedate_to_datetime
from html.parser import HTMLParser
import http.client
import ipaddress
import json
import re
import socket
import time
import unicodedata
from urllib.parse import urljoin, urlsplit

CVE = re.compile(r"\bCVE-\d{4}-\d{4,}\b", re.I)
MAX_SOURCE_BYTES = 1_000_000


class SourceUnavailable(Exception):
    def __init__(self, message, transient=False):
        super().__init__(message)
        self.transient = transient


class SourceUnverified(Exception):
    pass


class SourceText(HTMLParser):
    # Inline markup must not manufacture spaces inside CVE IDs or words.
    # Separate blocks, and keep metadata separate from visible prose.
    blocks = frozenset(("address", "article", "aside", "blockquote", "br",
                        "dd", "div", "dl", "dt", "fieldset", "figcaption",
                        "figure", "footer", "form", "h1", "h2", "h3", "h4",
                        "h5", "h6", "header", "hr", "li", "main", "nav",
                        "ol", "p", "pre", "section", "table", "tbody",
                        "td", "th", "thead", "tr", "ul"))

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.metadata = []
        self.hidden = set()

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "template"):
            self.hidden.add(tag)
        if self.hidden:
            return
        if tag in self.blocks:
            self.parts.append(" ")
        fields = dict(attrs)
        if tag == "time" and fields.get("datetime"):
            self.metadata.append(fields["datetime"])
        if tag == "meta" and fields.get("content") and re.search(
            "publish|date|release", fields.get("property") or fields.get("name") or "", re.I
        ):
            self.metadata.append(fields["content"])

    def handle_endtag(self, tag):
        self.hidden.discard(tag)
        if not self.hidden and tag in self.blocks:
            self.parts.append(" ")

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data)

    def text(self):
        return normalize("".join(self.parts) + " " + " ".join(self.metadata))


def extract_source_text(content, content_type, charset):
    decoded = content.decode(charset or "utf-8", errors="replace")
    if content_type == "text/plain":
        return normalize(decoded)
    parser = SourceText()
    parser.feed(decoded)
    parser.close()
    # HTTP response is already bounded by MAX_SOURCE_BYTES; do not silently
    # truncate evidence after the first 65,000 characters.
    return parser.text()


def public_socket(address, timeout, source_address=None):
    host, port = address
    addresses = {row[4][0] for row in socket.getaddrinfo(host, port, type=socket.SOCK_STREAM)}
    if not addresses or any(not ipaddress.ip_address(value).is_global for value in addresses):
        raise SourceUnavailable("Non-public source address")
    for value in sorted(addresses):
        try:
            return socket.create_connection((value, port), timeout, source_address)
        except OSError:
            continue
    raise SourceUnavailable("Primary source unreachable", transient=True)


def _primary_source_once(url):
    try:
        initial = urlsplit(url)
        for _ in range(4):
            parts = urlsplit(url)
            if (parts.scheme != "https" or not parts.hostname or parts.hostname != initial.hostname
                    or parts.username or parts.password or parts.port not in (443, None)):
                raise SourceUnavailable("Unsafe source or redirect destination")
            client = http.client.HTTPSConnection(parts.hostname, timeout=10)
            client._create_connection = public_socket
            path = parts.path or "/"
            if parts.query:
                path += "?" + parts.query
            try:
                client.request("GET", path, headers={"User-Agent": "weownit-briefing-source-review/1.0"})
                response = client.getresponse()
                if response.status in (301, 302, 303, 307, 308) and response.getheader("Location"):
                    url = urljoin(url, response.getheader("Location"))
                    continue
                if response.status != 200:
                    raise SourceUnavailable(f"Primary source HTTP {response.status}",
                                            transient=response.status in (408, 429, 500, 502, 503, 504))
                if response.headers.get_content_type() not in ("text/html", "text/plain"):
                    raise SourceUnavailable("Primary source did not return reviewable text")
                content = response.read(MAX_SOURCE_BYTES + 1)
                if len(content) > MAX_SOURCE_BYTES:
                    raise SourceUnavailable("Primary source exceeds review limit")
                return url, extract_source_text(content, response.headers.get_content_type(),
                                                response.headers.get_content_charset())
            finally:
                client.close()
    except (TimeoutError, ConnectionError, socket.gaierror) as exc:
        raise SourceUnavailable("Transient source connection failure", transient=True) from exc
    except (OSError, ValueError, LookupError, http.client.HTTPException) as exc:
        raise SourceUnavailable("Could not retrieve primary source") from exc
    raise SourceUnavailable("Too many source redirects")


def primary_source(url):
    # Retry bounded transient transport failures; preserve source and SSRF checks.
    for attempt in range(2):
        try:
            return _primary_source_once(url)
        except SourceUnavailable as exc:
            if not exc.transient or attempt == 1:
                raise
            time.sleep(2)


def normalize(value):
    return " ".join(value.split())


def evidence_text(value):
    # Preserve words and numbers; tolerate typography and HTML text-node spacing.
    value = unicodedata.normalize("NFC", value).translate(str.maketrans({
        "\u2018": "'", "\u2019": "'", "\u201c": '"', "\u201d": '"',
        "\u00ad": "", "\u200b": "", "\ufeff": "",
        "\u2010": "-", "\u2011": "-",
    }))
    return re.sub(r"\s+([,.;:!?])", r"\1", normalize(value))


def source_contains(text, quote):
    return evidence_text(quote) in evidence_text(text)


def date_supported(value, quote):
    # Compare complete date tokens, including unpadded day-first dates used
    # by government and vendor advisories. Never match 9 within 19 or 29.
    text = normalize(quote.replace(",", " ")).casefold()
    # Metadata often uses an ISO date followed by a timestamp.
    if re.search(r"(?<!\w)" + re.escape(value.isoformat()) + r"(?:(?!\w)|(?=t\d{2}:))", text):
        return True
    dates = set()
    for month in (value.strftime("%B"), value.strftime("%b")):
        for day in (str(value.day), f"{value.day:02d}"):
            dates.add(f"{month} {day} {value.year}")
            dates.add(f"{day} {month} {value.year}")
    if any(re.search(r"(?<!\w)" + re.escape(candidate.casefold()) + r"(?!\w)", text)
           for candidate in dates):
        return True
    try:
        return parsedate_to_datetime(quote).date() == value
    except (TypeError, ValueError):
        return False


class PreparationMissing(SourceUnverified):
    pass


def prepare_article(story, today, fetch_source=primary_source):
    review = story.get("preparation")
    if not isinstance(review, dict):
        raise PreparationMissing("Prepare source evidence and French copy for this revision")
    url, text = fetch_source(story["url"])
    try:
        source_date = date.fromisoformat(review["date"])
        date_quote = normalize(review["date_quote"])
        quotes = review["claim_quotes"]
        french = review["fr"]
        fr_guidance = review["guidance"]
        official = [story["guidance"][lang]["official"] for lang in ("en", "ro")]
        approved_text = " ".join(story["en"] + story["ro"] + official +
                                 [story["guidance"][lang]["weownit"] for lang in ("en", "ro")])
        cves = sorted({match.upper() for match in CVE.findall(approved_text)})
        if review["verified"] is not True:
            raise SourceUnverified("Review is not verified")
        if source_date > today:
            raise SourceUnverified("Source date is in the future")
        if len(date_quote) < 6 or not date_supported(source_date, date_quote):
            raise SourceUnverified("Reviewed date quotation does not support source date")
        if not source_contains(text, date_quote):
            raise SourceUnverified("Reviewed date quotation absent from fetched text")
        if not isinstance(quotes, list) or not 1 <= len(quotes) <= 16:
            raise SourceUnverified("Invalid supporting quotation count")
        for index, quote in enumerate(quotes, 1):
            if not isinstance(quote, str) or len(normalize(quote)) < 12:
                raise SourceUnverified(f"Supporting quotation {index} is invalid")
            if not source_contains(text, quote):
                raise SourceUnverified(f"Supporting quotation {index} absent from fetched text")
        source_cves = {match.upper() for match in CVE.findall(evidence_text(text))}
        missing_cves = [cve for cve in cves if cve not in source_cves]
        if missing_cves:
            raise SourceUnverified("CVE absent from fetched text: " + ", ".join(missing_cves))
        if (not isinstance(french, list) or len(french) != 5
                or not all(isinstance(field, str) and field.strip() for field in french)
                or not all(fr_guidance[k].strip() for k in ("official", "weownit"))
                or not set(CVE.findall(json.dumps([french, fr_guidance]).upper())).issubset(cves)):
            raise SourceUnverified("Invalid French translation or guidance")
    except (KeyError, TypeError, ValueError, AttributeError) as exc:
        raise SourceUnverified("Invalid source evidence") from exc

    category = story["cat"].casefold()
    if "vendor" in category or "vulnerabilit" in category:
        cat = 1
    elif "ransom" in category:
        cat = 3
    elif "hack" in category or "incident" in category:
        cat = 4
    else:
        cat = 1 if cves else 2
    slug = re.sub(r"[^a-z0-9]+", "-", story["id"].lower()).strip("-")
    if not slug:
        raise SourceUnverified("Invalid article slug")
    article = {
        "id": story["id"], "slug": slug, "cat": cat, "status": "published",
        "date": source_date.isoformat(), "reviewedAt": today.isoformat(), "publishedAt": today.isoformat(),
        "archive": False, "cves": cves, "sources": [[urlsplit(url).hostname, url]],
    }
    status = {"en": "Source verified", "ro": "Sursă verificată", "fr": "Source vérifiée"}
    help_label = {"en": "Independent weownit.net guidance", "ro": "Recomandare independentă weownit.net",
                  "fr": "Recommandation indépendante de weownit.net"}
    for lang in ("en", "ro", "fr"):
        title, summary, applicability, containment, verification = french if lang == "fr" else story[lang]
        guidance = fr_guidance if lang == "fr" else story["guidance"][lang]
        article[lang] = {
            "title": title, "desc": summary, "status": status[lang],
            "tech": applicability, "step": guidance["official"], "facts": guidance["official"],
            "context": summary, "checks": [applicability, containment, verification], "take": verification,
            "help": help_label[lang],
            "support": guidance["weownit"],
        }
    return article
