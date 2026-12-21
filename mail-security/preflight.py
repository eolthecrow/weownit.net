"""Fixed-domain Cloudflare preflight. GET only; never prints secrets or private DNS."""
import fnmatch
import json
import os
import re
import sys
import urllib.parse
import urllib.request

DOMAIN = "weownit.net"
HOST = "mta-sts." + DOMAIN
WORKER = "weownit-mta-sts-testing"
EXPECTED_MX = {"route1.mx.cloudflare.net", "route2.mx.cloudflare.net", "route3.mx.cloudflare.net"}


def require(condition, message):
    if not condition:
        raise SystemExit(message)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def main():
    token = os.environ.get("CLOUDFLARE_API_TOKEN", "")
    account = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "")
    mode = os.environ.get("MAIL_OPERATION", "inventory")
    require(token and re.fullmatch(r"[a-fA-F0-9]{32}", account), "Cloudflare deployment secrets missing or invalid.")
    require(mode in {"inventory", "deploy-testing"}, "Unsupported operation.")
    if mode == "deploy-testing":
        require(os.environ.get("OWNER_PREFLIGHT") == "true", "Owner preflight not confirmed.")
    opener = urllib.request.build_opener(NoRedirect())

    def get(path, params=None):
        url = "https://api.cloudflare.com/client/v4" + path
        if params:
            url += "?" + urllib.parse.urlencode(params)
        req = urllib.request.Request(url, headers={"Authorization": "Bearer " + token, "Accept": "application/json"})
        try:
            with opener.open(req, timeout=20) as res:
                data = json.loads(res.read(2_000_000))
        except Exception:
            raise SystemExit("Cloudflare API read failed; check token scopes and account. No change made.") from None
        require(data.get("success") is True and isinstance(data.get("result"), list), "Unexpected API response; stop.")
        info = data.get("result_info") or {}
        require(info.get("total_pages", 1) <= 1 and not (info.get("cursors") or {}).get("after"), "Inventory is paginated; stop for manual review.")
        return data["result"]

    zones = get("/zones", {"name": DOMAIN, "account.id": account, "status": "active"})
    require(len(zones) == 1 and zones[0].get("name") == DOMAIN and zones[0].get("account", {}).get("id") == account, "Expected active zone not uniquely identified.")
    zone = zones[0]["id"]
    require(re.fullmatch(r"[a-fA-F0-9]{32}", zone), "Unexpected zone identifier.")

    def records(name):
        return get(f"/zones/{zone}/dns_records", {"name.exact": name, "per_page": 100})

    root = records(DOMAIN)
    mx = {r["content"].lower().rstrip(".") for r in root if r["type"] == "MX"}
    policy_host = records(HOST)
    marker = records("_mta-sts." + DOMAIN)
    reports = records("_smtp._tls." + DOMAIN)
    domains = get(f"/accounts/{account}/workers/domains")
    scripts = get(f"/accounts/{account}/workers/scripts")
    routes = get(f"/zones/{zone}/workers/routes")
    domain_conflict = any(d.get("hostname", "").lower() == HOST for d in domains)
    script_conflict = any(s.get("id") == WORKER for s in scripts)
    # Check route patterns against both policy endpoint and hostname root.
    route_conflict = any(
        fnmatch.fnmatchcase(target, str(r.get("pattern", "")).lower())
        for r in routes
        for target in (HOST + "/", HOST + "/.well-known/mta-sts.txt",
                       "https://" + HOST + "/", "https://" + HOST + "/.well-known/mta-sts.txt")
    )
    print("Cloudflare zone and account verified.")
    print("MX set matches Cloudflare Email Routing:", mx == EXPECTED_MX)
    print("Apex CAA count:", sum(r["type"] == "CAA" for r in root))
    print("Apex SPF count:", sum(r["type"] == "TXT" and r["content"].lstrip('"').lower().startswith("v=spf1") for r in root))
    print("MTA-STS marker records:", len(marker))
    print("TLS-RPT records:", len(reports))
    print("MTA-STS hostname or Worker conflict:", bool(policy_host or domain_conflict or script_conflict or route_conflict))
    if mode == "deploy-testing":
        require(mx == EXPECTED_MX, "Unexpected MX set. Stop.")
        require(not (policy_host or domain_conflict or script_conflict or route_conflict or marker), "Existing policy or route detected; stop rather than overwrite.")
        print("Fresh isolated Worker deployment preflight passed. No DNS TXT changes made.")


if __name__ == "__main__":
    main()
