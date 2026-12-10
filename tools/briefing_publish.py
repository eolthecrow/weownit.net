#!/usr/bin/env python3
"""Run the owner-approved publication contract for one opaque dashboard request."""

import base64
from datetime import datetime
import json
import os
import re
import sys
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
import xml.etree.ElementTree as ET
from zoneinfo import ZoneInfo

from briefing_publication_gate import _https, plan_publication
from briefing_publish_content import PreparationMissing, SourceUnavailable, SourceUnverified, prepare_article
from check_briefing_live import public_get

REPO = "eolthecrow/weownit.net"
CONTENT = "content/security-briefing.json"
READY_SHA = re.compile(r"[a-f0-9]{40}")
PATHS = {"index.html", "briefing.html", "assets/security-briefing-data.js", "sitemap.xml", CONTENT,
         "briefing/feed-en.xml", "briefing/feed-ro.xml", "briefing/feed-fr.xml"}


class PublishFailure(Exception):
    def __init__(self, reason, detail=None):
        super().__init__(reason)
        self.reason = reason
        self.detail = detail


class PublicationBaseChanged(PublishFailure):
    def __init__(self):
        super().__init__('ci_failed', 'Publication base changed; rebuild required')


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def api(url, token, body=None, method=None, extra_headers=None):
    request = Request(url, data=None if body is None else json.dumps(body).encode(), method=method, headers={
        "Authorization": "Bearer " + token, "Content-Type": "application/json",
        "Accept": "application/json", "User-Agent": "weownit-briefing-publisher",
        **(extra_headers or {}),
    })
    with build_opener(NoRedirect()).open(request, timeout=30) as response:
        payload = response.read(8_000_001)
        if len(payload) > 8_000_000:
            raise PublishFailure("runner_failed")
        return json.loads(payload) if payload else {}


class Publisher:
    def __init__(self):
        self.site = os.environ["BRIEFING_DASHBOARD_URL"].rstrip("/")
        site = urlsplit(self.site)
        if (site.scheme != "https" or not site.hostname or not site.hostname.endswith(".chatgpt.site")
                or site.username or site.password or site.path or site.query or site.fragment or site.port):
            raise PublishFailure("runner_failed")
        self.site_token = os.environ["BRIEFING_SITE_ACCESS_TOKEN"]
        self.runner_token = os.environ["BRIEFING_RUNNER_TOKEN"]
        self.github_token = os.environ["BRIEFING_GITHUB_TOKEN"]
        self.job = os.environ["BRIEFING_REQUEST_ID"]
        self.run_id = os.environ["GITHUB_RUN_ID"] + ":" + os.environ["GITHUB_RUN_ATTEMPT"]
        if not (re.fullmatch("[a-f0-9]{32}", self.job)
                and all((self.site_token, self.runner_token, self.github_token))):
            raise PublishFailure("runner_failed")
        self.results = {}

    def github(self, path, body=None, method=None):
        return api("https://api.github.com/repos/" + REPO + "/" + path, self.github_token, body, method,
                   {"Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28"})

    def runner(self, action, **args):
        return api(self.site + "/api/publication/runner", self.runner_token, {
            "id": self.job, "run": self.run_id, "action": action, **args,
        }, extra_headers={"OAI-Sites-Authorization": "Bearer " + self.site_token})

    def update(self, phase, **extra):
        self.runner("update", phase=phase, results=self.results, **extra)

    def main_sha(self):
        value = self.github("git/ref/heads/main")["object"]["sha"]
        if not READY_SHA.fullmatch(value):
            raise PublishFailure("runner_failed")
        return value

    def document(self, ref):
        record = self.github("contents/" + CONTENT + "?" + urlencode({"ref": ref}))
        return json.loads(base64.b64decode(record["content"])), record["sha"]

    def open_publication_records(self):
        matched = []
        # Refuse to assume that a saturated page contains every open PR.
        prs = self.github("pulls?state=open&base=main&per_page=100")
        if len(prs) == 100:
            raise PublishFailure("runner_failed")
        for pr in prs:
            head = pr["head"]
            if head["ref"].startswith("briefing/auto-") and (head.get("repo") or {}).get("full_name") == REPO:
                matched.extend(self.document(head["sha"])[0]["articles"])
        return matched

    def stage(self, candidates, current, open_records, today):
        occupied = current + open_records
        ready = []
        for story in candidates:
            story_id = story["id"]
            start = plan_publication([story], [story_id], occupied, {})["stories"][0]
            if start["state"] in ("DUPLICATE_COVERED", "ALREADY_PUBLISHED"):
                self.results[story_id] = "duplicate"
                continue
            if (start["reason"] == "Incomplete EN/RO guidance or story data"
                    or _https(story.get("url")) is None):
                self.results[story_id] = "source_unverified"
                continue
            try:
                article = prepare_article(story, today)
                url = article["sources"][0][1]
                row = plan_publication([dict(story, slug=article["slug"])], [story_id], occupied, {
                    story_id: {"verified": True, "date_verified": True, "claims_verified": True, "verified_url": url},
                })["stories"][0]
                canonical = {_https(entry[1]) for existing in occupied for entry in existing.get("sources", [])}
                if row["state"] == "DUPLICATE_COVERED" or _https(url) in canonical:
                    self.results[story_id] = "duplicate"
                elif row["state"] == "SOURCE_VERIFIED":
                    ready.append(article)
                    occupied.append(article)
                else:
                    self.results[story_id] = "source_unverified"
            except PreparationMissing:
                self.results[story_id] = "preparation_missing"
                print(f"Source review {story_id!r}: preparation missing", file=sys.stderr)
            except SourceUnavailable as exc:
                self.results[story_id] = "source_unavailable"
                print(f"Source review {story_id!r}: {exc}", file=sys.stderr)
            except SourceUnverified as exc:
                self.results[story_id] = "source_unverified"
                print(f"Source review {story_id!r}: {exc}", file=sys.stderr)
            except (HTTPError, URLError, TimeoutError, ValueError) as exc:
                self.results[story_id] = "source_unverified"
                print(f"Source review {story_id!r}: {type(exc).__name__}", file=sys.stderr)
        return ready

    def required_jobs(self, workflow, sha, event, names, reason, deadline, branch=None):
        target = "actions/" if workflow is None else "actions/workflows/" + workflow + "/"
        while time.monotonic() < deadline:
            # Recently finished runs can be missing from GitHub's filtered
            # index even when present in the workflow's recent runs.
            runs = self.github(target + "runs?per_page=100")["workflow_runs"]
            for run in runs:
                if (run["head_sha"] != sha or run.get("event") != event
                        or (branch and run.get("head_branch") != branch)):
                    continue
                if workflow is None and run.get("path") != "dynamic/pages/pages-build-deployment":
                    continue
                if run.get("status") != "completed":
                    break
                label = workflow or "GitHub Pages"
                if run.get("conclusion") != "success":
                    raise PublishFailure(reason, f"{label} run {run['id']} did not pass")
                jobs = self.github("actions/runs/" + str(run["id"]) + "/jobs?per_page=100")["jobs"]
                by_name = {job["name"]: job.get("conclusion") for job in jobs}
                if all(by_name.get(name) == "success" for name in names):
                    return
                # GitHub can expose the completed run before its job results
                # are visible through the separate jobs endpoint.
                if any(by_name.get(name) not in (None, "success") for name in names):
                    raise PublishFailure(reason, f"{label} run {run['id']} has a non-passing required job")
                break
            time.sleep(10)
        raise PublishFailure(reason, f"Timed out confirming {workflow or 'GitHub Pages'}")

    def build_and_merge(self, document, file_sha, base_sha, articles, original_stories, deadline):
        self.update("building")
        attempt = getattr(self, "build_attempt", 0)
        branch = "briefing/auto-" + self.job + (f"-retry-{attempt}" if attempt else "")
        document["articles"].extend(articles)
        payload = (json.dumps(document, indent=2, ensure_ascii=False) + "\n").encode()
        self.github("git/refs", {"ref": "refs/heads/" + branch, "sha": base_sha})
        write = self.github("contents/" + CONTENT, {
            "branch": branch, "sha": file_sha, "message": "Add approved Security Briefing articles",
            "content": base64.b64encode(payload).decode("ascii"),
        }, "PUT")
        source_sha = write["commit"]["sha"]
        self.required_jobs("briefing-autobuild.yml", source_sha, "push", ("generate",), "ci_failed", deadline, branch)
        head_sha = self.github("git/ref/heads/" + branch)["object"]["sha"]
        built, _ = self.document(head_sha)
        if built != document:
            raise PublishFailure("ci_failed")
        pr = self.github("pulls", {
            "base": "main", "head": branch, "title": "Publish approved Security Briefing articles",
            "body": "Owner-approved briefing publication. Source validation and localized generation passed. Required GitHub checks must pass before merge.",
        })
        number = str(pr["number"])
        self.update("checking")
        try:
            self.required_jobs("verify-tools.yml", head_sha, "pull_request", ("verify", "browser"),
                               "ci_failed", deadline, branch)
            self.confirm_publication_diff(base_sha, head_sha, articles)
        except PublishFailure:
            self.close_unmerged_pr(number, head_sha)
            raise
        for attempt in range(4):
            current_pr = self.github("pulls/" + number)
            if (current_pr.get("merged") and current_pr["head"]["sha"] == head_sha
                    and READY_SHA.fullmatch(current_pr.get("merge_commit_sha") or "")):
                return current_pr["merge_commit_sha"]
            if current_pr["head"]["sha"] != head_sha:
                self.close_unmerged_pr(number, head_sha)
                raise PublishFailure("ci_failed", "Publication PR head changed")
            if self.main_sha() != base_sha:
                self.close_unmerged_pr(number, head_sha)
                raise PublicationBaseChanged()
            fresh = {row["id"]: row for row in self.runner("check")["stories"]}
            if any(fresh.get(a["id"]) != original_stories[a["id"]] for a in articles):
                self.close_unmerged_pr(number, head_sha)
                raise PublishFailure("approval_changed")
            try:
                merged = self.github("pulls/" + number + "/merge",
                                     {"sha": head_sha, "merge_method": "squash"}, "PUT")
            except HTTPError as exc:
                if exc.code not in (405, 409):
                    raise
            else:
                if merged.get("merged") is True and READY_SHA.fullmatch(merged.get("sha", "")):
                    return merged["sha"]
            if attempt < 3 and time.monotonic() < deadline:
                time.sleep(10)
            else:
                break
        # Resolve the current PR state before closing a PR after an ambiguous merge response.
        current_pr = self.github("pulls/" + number)
        if (current_pr.get("merged") and current_pr["head"]["sha"] == head_sha
                and READY_SHA.fullmatch(current_pr.get("merge_commit_sha") or "")):
            return current_pr["merge_commit_sha"]
        self.close_unmerged_pr(number, head_sha)
        raise PublishFailure("ci_failed", "GitHub did not accept the checked publication merge")

    def confirm_publication_diff(self, base_sha, head_sha, articles):
        comparison = self.github("compare/" + base_sha + "..." + head_sha + "?per_page=100")
        files = {item["filename"] for item in comparison.get("files", [])}
        if (comparison.get("status") != "ahead" or not files
                or not {CONTENT, "assets/security-briefing-data.js", "briefing/feed-en.xml",
                        "briefing/feed-ro.xml", "briefing/feed-fr.xml"}.issubset(files)
                or any(name not in PATHS and not re.fullmatch(r"briefing/[a-z0-9-]+\.html", name)
                       for name in files)
                or any("briefing/" + article["slug"] + ".html" not in files for article in articles)):
            raise PublishFailure("ci_failed", "Publication PR did not have the expected file changes")

    def close_unmerged_pr(self, number, head_sha):
        # A failed open PR would otherwise shield its article from future
        # approved batches. Keep the branch and logs for investigation.
        try:
            pr = self.github("pulls/" + number)
            if pr.get("state") == "open" and pr["head"]["sha"] == head_sha:
                self.github("pulls/" + number, {"state": "closed"}, "PATCH")
        except (HTTPError, URLError, TimeoutError):
            print("Could not close the failed publication PR.", file=sys.stderr)

    @staticmethod
    def verify_public(articles, require_rss, fetch=public_get):
        landing = fetch("briefing.html")
        script = re.search(r'src="(assets/security-briefing-data\.js\?v=[a-f0-9]+)"', landing)
        if not script:
            raise PublishFailure("live_failed")
        data = fetch(script.group(1))
        match = re.search(r"window\.SecurityBriefingData=(.*);\s*$", data)
        if not match:
            raise PublishFailure("live_failed")
        published = {entry["id"]: entry for entry in json.loads(match.group(1))["articles"]}
        for article in articles:
            slug = article["slug"]
            if published.get(article["id"]) != article or slug + ".html" not in landing:
                raise PublishFailure("live_failed")
            for lang in ("en", "ro", "fr"):
                path = "briefing/" + slug + ".html?lang=" + lang
                if 'data-sb-slug="' + slug + '"' not in fetch(path):
                    raise PublishFailure("live_failed")
        if require_rss:
            for lang in ("en", "ro", "fr"):
                feed = ET.fromstring(fetch("briefing/feed-" + lang + ".xml"))
                links = {item.text for item in feed.findall(".//item/link")}
                if any("https://weownit.net/briefing/" + a["slug"] + ".html?lang=" + lang not in links
                       for a in require_rss):
                    raise PublishFailure("live_failed")

    def execute(self):
        request = self.runner("claim")
        rows = {item["id"]: item for item in request["stories"]}
        self.results.update((story_id, "approval_changed") for story_id in request["ids"] if story_id not in rows)
        deadline = time.monotonic() + 28 * 60
        try:
            now = datetime.now(ZoneInfo("Europe/Bucharest")).date()
            # Rebuild against a fresh main snapshot after concurrent website changes.
            # Do not reuse stale generated files or merge a changed PR head.
            for attempt in range(3):
                self.build_attempt = attempt
                if attempt:
                    fresh = {row["id"]: row for row in self.runner("check")["stories"]}
                    for story_id, original in list(rows.items()):
                        if fresh.get(story_id) != original:
                            self.results[story_id] = "approval_changed"
                            del rows[story_id]
                base_sha = self.main_sha()
                canonical, file_sha = self.document(base_sha)
                existing = {article["id"]: article for article in canonical["articles"] if article["status"] == "published"}
                reconciled = [existing[story_id] for story_id in rows.keys() & existing.keys()]
                for story_id in rows:
                    self.results.pop(story_id, None)
                new = self.stage([row for story_id, row in rows.items() if story_id not in existing],
                                 canonical["articles"], self.open_publication_records(), now)
                if not (new or reconciled):
                    self.update("blocked")
                    return
                try:
                    sha = self.build_and_merge(canonical, file_sha, base_sha, new, rows, deadline) if new else base_sha
                    break
                except PublicationBaseChanged:
                    if attempt == 2 or time.monotonic() >= deadline:
                        raise PublishFailure("ci_failed", "Publication base kept changing; retry budget exhausted")
                    print(f"Publication base changed; rebuilding from current main (attempt {attempt + 2}/3)", file=sys.stderr)
            self.update("deploying")
            self.required_jobs(None, sha, "dynamic", ("build", "deploy"), "deploy_failed", deadline, "main")
            deployed, _ = self.document(sha)
            deployed_by_id = {article["id"]: article for article in deployed["articles"]}
            articles = new + reconciled
            if any(deployed_by_id.get(article["id"]) != article for article in articles):
                raise PublishFailure("deploy_failed")
            for attempt in range(4):
                try:
                    self.verify_public(articles, articles)
                    break
                except (PublishFailure, URLError, TimeoutError, ValueError, ET.ParseError):
                    if attempt == 3:
                        raise PublishFailure("live_failed") from None
                    time.sleep(15)
            self.update("completed", commitSha=sha,
                        articles=[{"id": article["id"], "slug": article["slug"]} for article in articles])
        except Exception as exc:
            reason = exc.reason if isinstance(exc, PublishFailure) else "runner_failed"
            self.results.update((story_id, self.results.get(story_id, reason)) for story_id in rows)
            self.update("failed")
            detail = exc.detail if isinstance(exc, PublishFailure) else None
            raise PublishFailure(reason, detail) from None


def main():
    try:
        Publisher().execute()
    except Exception as exc:
        # The repository and Actions logs are public. Keep private details in the dashboard.
        reason = exc.reason if isinstance(exc, PublishFailure) else "runner_failed"
        detail = exc.detail if isinstance(exc, PublishFailure) else None
        print("Publication stopped: " + reason + (f" ({detail})" if detail else ""), file=sys.stderr)
        return 1
    print("Publication workflow finished. See the private dashboard for per-article results.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
