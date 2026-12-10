"""Fixture acceptance for the owner-only publisher. No external writes or live articles."""
from datetime import date
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))

from briefing_publish import Publisher, PublishFailure, PublicationBaseChanged
from briefing_publish_content import (PreparationMissing, SourceUnverified, SourceUnavailable,
                                      prepare_article, primary_source, extract_source_text)

TODAY = date(2026, 12, 1)
CLAIM = "The vendor confirms affected builds and provides fixed releases."
DATE = "November 29, 2026"
STORY = {
    "id": "test-item", "cat": "Vendor", "url": "https://vendor.example/advisory",
    "en": ["Test title", "Test summary", "Test scope", "Install update", "Verify build"],
    "ro": ["Titlu test", "Rezumat test", "Scop test", "Instalați actualizarea", "Verificați versiunea"],
    "guidance": {
        "en": {"official": "Install the fixed release", "weownit": "Verify in staging"},
        "ro": {"official": "Instalați versiunea corectată", "weownit": "Verificați în etapa de test"},
    },
}
EVIDENCE = {"verified": True, "date": "2026-11-29", "date_quote": DATE, "claim_quotes": [CLAIM],
            "fr": ["Titre", "Résumé", "Portée", "Installer", "Vérifier"],
            "guidance": {"official": "Installer le correctif", "weownit": "Tester en préproduction"}}


def article(story=STORY, evidence=EVIDENCE):
    return prepare_article({**story, "preparation": evidence}, TODAY, lambda url: (url, DATE + " " + CLAIM))


class PublishTests(unittest.TestCase):
    def make_publisher(self):
        publisher = Publisher.__new__(Publisher)
        publisher.results = {}
        publisher.job = "1" * 32
        return publisher

    def test_date_quote_claim_quote_and_cves_must_appear_in_primary_source(self):
        self.assertEqual(article()["date"], "2026-11-29")
        for evidence in (
            {**EVIDENCE, "date": "2026-11-30"},
            {**EVIDENCE, "claim_quotes": ["False claim with enough characters to meet the length check"]},
            {**EVIDENCE, "verified": False},
            {**EVIDENCE, "fr": ["CVE-2026-1234", *EVIDENCE["fr"][1:]]},
        ):
            with self.assertRaises(SourceUnverified):
                article(evidence=evidence)
        with self.assertRaises(SourceUnverified):
            article({**STORY, "en": ["Unverified CVE-2026-123456", *STORY["en"][1:]]})

    def test_supported_source_date_formats_and_editorial_categories(self):
        for quote in ("November 29 2026", "Nov 29 2026", "29 Nov 2026", DATE):
            row = {**STORY, "preparation": {**EVIDENCE, "date_quote": quote}}
            result = prepare_article(row, TODAY, lambda url: (url, quote + " " + CLAIM))
            self.assertEqual(result["date"], "2026-11-29")
        for category, expected in (("Vulnerabilities", 1), ("Threat intel", 2),
                                   ("Ransomware", 3), ("Hacking", 4), ("Incident", 4)):
            self.assertEqual(article({**STORY, "cat": category})["cat"], expected)

    def test_single_digit_day_first_source_dates(self):
        day = date(2026, 12, 9)
        for quote in ("9 December 2026", "09 December 2026", "9 Dec 2026",
                      "December 9, 2026", "2026-12-09", "2026-12-09T08:30:00Z"):
            with self.subTest(quote=quote):
                row = {**STORY, "preparation": {**EVIDENCE, "date": day.isoformat(), "date_quote": quote}}
                self.assertEqual(prepare_article(row, day, lambda url: (url, quote + " " + CLAIM))["date"], day.isoformat())
        for quote in ("19 December 2026", "29 December 2026", "9 December 2025"):
            row = {**STORY, "preparation": {**EVIDENCE, "date": day.isoformat(), "date_quote": quote}}
            with self.subTest(quote=quote), self.assertRaisesRegex(SourceUnverified, "does not support"):
                prepare_article(row, day, lambda url: (url, quote + " " + CLAIM))

    def test_source_typography_tolerated_but_missing_quote_reported(self):
        quote = "Vendor’s update is available, install immediately."
        row = {**STORY, "preparation": {**EVIDENCE, "claim_quotes": [quote]}}
        self.assertEqual(prepare_article(row, TODAY, lambda url: (
            url, DATE + " Vendor's update is available , install immediately."
        ))["date"], "2026-11-29")
        with self.assertRaisesRegex(SourceUnverified, "quotation 1 absent"):
            prepare_article(row, TODAY, lambda url: (url, DATE + " Unrelated text"))
        with self.assertRaisesRegex(SourceUnverified, "date quotation absent"):
            prepare_article(row, TODAY, lambda url: (url, quote))

    def test_source_extraction_preserves_inline_tokens_and_full_bounded_text(self):
        html = ('<html><head><meta property="article:published_time" content="2026-11-29">'
                '<script>False supporting quotation in script</script></head><body>'
                '<p>' + 'x' * 66000 + '</p><p>CVE-2026-<strong>123456</strong></p>'
                '<p>The vendor confirms <em>affected builds</em> and provides fixed releases.</p>'
                '<template>Hidden template quotation</template></body></html>')
        text = extract_source_text(html.encode(), "text/html", "utf-8")
        self.assertIn("CVE-2026-123456", text)
        self.assertIn(CLAIM, text)
        self.assertIn("2026-11-29", text)
        self.assertNotIn("False supporting quotation", text)
        self.assertNotIn("Hidden template quotation", text)
        self.assertEqual(extract_source_text(b"Version < 5 and > 2", "text/plain", "utf-8"),
                         "Version < 5 and > 2")

    def test_cve_verification_rejects_prefixes_and_accepts_typographic_hyphens(self):
        row = {**STORY, "en": ["CVE-2026-1234", *STORY["en"][1:]], "preparation": EVIDENCE}
        with self.assertRaisesRegex(SourceUnverified, "CVE absent"):
            prepare_article(row, TODAY, lambda url: (url, DATE + " " + CLAIM + " CVE-2026-12345"))
        result = prepare_article(row, TODAY, lambda url: (
            url, DATE + " " + CLAIM + " CVE‑2026‑1234"
        ))
        self.assertEqual(result["cves"], ["CVE-2026-1234"])

    def test_source_retry_only_for_transient_failures(self):
        result = (STORY["url"], DATE + " " + CLAIM)
        with patch("briefing_publish_content._primary_source_once", side_effect=[
            SourceUnavailable("HTTP 503", transient=True), result
        ]) as fetch, patch("briefing_publish_content.time.sleep") as delay:
            self.assertEqual(primary_source(STORY["url"]), result)
            self.assertEqual(fetch.call_count, 2)
            delay.assert_called_once_with(2)
        with patch("briefing_publish_content._primary_source_once", side_effect=SourceUnavailable("Unsafe source")) as fetch:
            with self.assertRaises(SourceUnavailable):
                primary_source(STORY["url"])
            fetch.assert_called_once()

    def test_missing_preparation_blocks_before_network(self):
        fetch = Mock()
        with self.assertRaises(PreparationMissing):
            prepare_article(STORY, TODAY, fetch)
        fetch.assert_not_called()
        publisher = self.make_publisher()
        self.assertEqual(publisher.stage([STORY], [], [], TODAY), [])
        self.assertEqual(publisher.results[STORY["id"]], "preparation_missing")

    def test_mixed_batch_publishes_only_independently_valid_articles(self):
        publisher = self.make_publisher()
        duplicate = {**STORY, "id": "dup"}
        blocked = {**STORY, "id": "blocked", "url": STORY["url"] + "-blocked", "guidance": {}}
        second = {**STORY, "id": "another", "url": STORY["url"] + "-another"}
        with patch("briefing_publish.prepare_article", side_effect=lambda row, today: article(row)):
            selected = publisher.stage([STORY, duplicate, blocked, second], [], [], TODAY)
        self.assertEqual([row["id"] for row in selected], ["test-item", "another"])
        self.assertEqual(publisher.results, {"dup": "duplicate", "blocked": "source_unverified"})

    def test_pages_accepts_exact_run_path_and_both_jobs(self):
        publisher = self.make_publisher()
        sha = "a" * 40
        run = {"head_sha": sha, "path": "dynamic/pages/pages-build-deployment",
               "event": "dynamic", "head_branch": "main",
               "id": 123, "status": "completed", "conclusion": "success"}
        publisher.github = Mock(side_effect=[
            {"workflow_runs": [run]}, {"jobs": [
                {"name": "build", "conclusion": "success"},
                {"name": "deploy", "conclusion": "success"},
            ]},
        ])
        with patch("briefing_publish.time.monotonic", return_value=0):
            publisher.required_jobs(None, sha, "dynamic", ("build", "deploy"), "deploy_failed", 1, "main")
        publisher.github = Mock(side_effect=[
            {"workflow_runs": [run]}, {"jobs": [{"name": "build", "conclusion": "success"}]},
        ])
        with (patch("briefing_publish.time.monotonic", side_effect=[0, 2]),
              patch("briefing_publish.time.sleep"),
              self.assertRaisesRegex(PublishFailure, "deploy_failed")):
            publisher.required_jobs(None, sha, "dynamic", ("build", "deploy"), "deploy_failed", 1, "main")

    def test_completed_workflow_waits_for_required_job_results(self):
        publisher = self.make_publisher()
        sha = "a" * 40
        result = {"workflow_runs": [{"head_sha": sha, "id": 123, "event": "pull_request",
                                     "status": "completed", "conclusion": "success"}]}
        verify = {"name": "verify", "conclusion": "success"}
        publisher.github = Mock(side_effect=[
            result, {"jobs": [verify, {"name": "browser", "conclusion": None}]},
            result, {"jobs": [verify, {"name": "browser", "conclusion": "success"}]},
        ])
        with patch("briefing_publish.time.monotonic", return_value=0), patch("briefing_publish.time.sleep") as delay:
            publisher.required_jobs("verify-tools.yml", sha, "pull_request", ("verify", "browser"), "ci_failed", 1)
        delay.assert_called_once_with(10)

    def test_build_uses_recent_runs_and_matches_commit_event_and_branch_locally(self):
        publisher = self.make_publisher()
        sha = "a" * 40
        branch = "briefing/auto-fixture"
        matching = {"head_sha": sha, "head_branch": branch, "event": "push", "id": 123,
                    "status": "completed", "conclusion": "success"}
        publisher.github = Mock(side_effect=[
            {"workflow_runs": [
                {**matching, "head_sha": "b" * 40, "id": 456},
                {**matching, "event": "pull_request", "id": 457},
                {**matching, "head_branch": "main", "id": 458},
                matching,
            ]},
            {"jobs": [{"name": "generate", "conclusion": "success"}]},
        ])
        with patch("briefing_publish.time.monotonic", return_value=0):
            publisher.required_jobs("briefing-autobuild.yml", sha, "push", ("generate",), "ci_failed", 1, branch)
        self.assertEqual(publisher.github.call_args_list[0].args[0],
                         "actions/workflows/briefing-autobuild.yml/runs?per_page=100")
        self.assertEqual(publisher.github.call_args_list[1].args[0],
                         "actions/runs/123/jobs?per_page=100")

    def test_git_checks_fail_before_merge(self):
        publisher = self.make_publisher()
        base, generated = "a" * 40, "b" * 40
        prepared = article()
        publisher.update = Mock()
        publisher.document = Mock(return_value=({"articles": [prepared]}, "f" * 40))
        publisher.required_jobs = Mock(side_effect=[None, PublishFailure("ci_failed")])
        publisher.close_unmerged_pr = Mock()
        publisher.github = Mock(side_effect=[{}, {"commit": {"sha": "c" * 40}},
                                            {"object": {"sha": generated}}, {"number": 123}])
        with self.assertRaisesRegex(PublishFailure, "ci_failed"):
            publisher.build_and_merge({"articles": []}, "d" * 40, base, [prepared], {STORY["id"]: STORY}, 1)
        self.assertEqual(publisher.github.call_count, 4)
        self.assertEqual(publisher.required_jobs.call_args.args[1:4], (generated, "pull_request", ("verify", "browser")))
        publisher.close_unmerged_pr.assert_called_once_with("123", generated)

    def test_merge_rechecks_approvals_after_transient_rejection(self):
        publisher = self.make_publisher()
        base, generated = "a" * 40, "b" * 40
        prepared = article()
        publisher.update = Mock()
        publisher.document = Mock(return_value=({"articles": [prepared]}, "f" * 40))
        publisher.required_jobs = Mock()
        publisher.confirm_publication_diff = Mock()
        publisher.main_sha = Mock(return_value=base)
        publisher.runner = Mock(side_effect=[{"stories": [STORY]}, {"stories": []}])
        publisher.close_unmerged_pr = Mock()
        pr = {"head": {"sha": generated}}
        publisher.github = Mock(side_effect=[{}, {"commit": {"sha": "c" * 40}},
            {"object": {"sha": generated}}, {"number": 123}, pr, {"merged": False}, pr])
        with (patch("briefing_publish.time.monotonic", return_value=0), patch("briefing_publish.time.sleep"),
              self.assertRaisesRegex(PublishFailure, "approval_changed")):
            publisher.build_and_merge({"articles": []}, "d" * 40, base, [prepared], {STORY["id"]: STORY}, 1)
        publisher.close_unmerged_pr.assert_called_once_with("123", generated)
        writes = [call for call in publisher.github.call_args_list if call.args[0].endswith("/merge")]
        self.assertEqual(len(writes), 1)
        self.assertEqual(writes[0].args[1]["sha"], generated)

    def test_live_requires_matching_content_and_three_language_feeds(self):
        prepared = article()
        slug = prepared["slug"]
        files = {
            "briefing.html": '<script src="assets/security-briefing-data.js?v=a"></script>' + slug + ".html",
            "assets/security-briefing-data.js?v=a": "window.SecurityBriefingData=" + json.dumps({"articles": [prepared]}) + ";",
        }
        for lang in ("en", "ro", "fr"):
            path = f"briefing/{slug}.html?lang={lang}"
            files[path] = f'<body data-sb-slug="{slug}">'
            files[f"briefing/feed-{lang}.xml"] = "<rss><channel><item><link>https://weownit.net/" + path + "</link></item></channel></rss>"
        Publisher.verify_public([prepared], [prepared], fetch=files.__getitem__)
        files["briefing/feed-fr.xml"] = "<rss/>"
        with self.assertRaisesRegex(PublishFailure, "live_failed"):
            Publisher.verify_public([prepared], [prepared], fetch=files.__getitem__)

    def test_bulk_publishes_verified_subset_and_keeps_blocked_and_duplicates(self):
        publisher = self.make_publisher()
        second = {**STORY, "id": "test-item-two", "url": STORY["url"] + "-two"}
        blocked = {**STORY, "id": "missing-preparation", "url": STORY["url"] + "-missing"}
        duplicate = {**STORY, "id": "duplicate"}
        rows = [STORY, second, blocked, duplicate]
        publisher.runner = Mock(return_value={"ids": [row["id"] for row in rows], "stories": rows})
        publisher.update = Mock()
        publisher.main_sha = Mock(return_value="a" * 40)
        released = [article(STORY), article(second)]
        publisher.document = Mock(side_effect=[
            ({"articles": []}, "d" * 40), ({"articles": released}, "e" * 40),
        ])
        publisher.open_publication_records = Mock(return_value=[])
        publisher.build_and_merge = Mock(return_value="b" * 40)
        publisher.required_jobs = Mock()
        publisher.verify_public = Mock()

        def prepare(row, today):
            if row["id"] == blocked["id"]:
                raise PreparationMissing
            return article(row)

        with patch("briefing_publish.prepare_article", side_effect=prepare):
            publisher.execute()
        publisher.verify_public.assert_called_once_with(released, released)
        publisher.update.assert_called_with("completed", commitSha="b" * 40, articles=[
            {"id": row["id"], "slug": row["slug"]} for row in released
        ])
        self.assertEqual(publisher.results, {blocked["id"]: "preparation_missing", duplicate["id"]: "duplicate"})

    def test_concurrent_main_update_rebuilds_and_revalidates_approved_story(self):
        publisher = self.make_publisher()
        prepared = article()
        publisher.runner = Mock(return_value={"ids": [STORY["id"]], "stories": [STORY]})
        publisher.update = Mock()
        publisher.main_sha = Mock(side_effect=["a" * 40, "b" * 40])
        publisher.document = Mock(side_effect=[
            ({"articles": []}, "d" * 40), ({"articles": []}, "e" * 40),
            ({"articles": [prepared]}, "f" * 40),
        ])
        publisher.stage = Mock(return_value=[prepared])
        publisher.open_publication_records = Mock(return_value=[])
        publisher.build_and_merge = Mock(side_effect=[PublicationBaseChanged(), "c" * 40])
        publisher.required_jobs = Mock()
        publisher.verify_public = Mock()
        publisher.execute()
        self.assertEqual(publisher.stage.call_count, 2)
        self.assertEqual(publisher.build_and_merge.call_count, 2)
        self.assertEqual(publisher.build_and_merge.call_args_list[1].args[2], "b" * 40)
        self.assertEqual(publisher.build_attempt, 1)
        publisher.runner.assert_any_call("check")
        publisher.verify_public.assert_called_once_with([prepared], [prepared])
        self.assertEqual(publisher.update.call_args.args[0], "completed")

    def test_concurrent_main_retry_never_publishes_revoked_approval(self):
        publisher = self.make_publisher()
        publisher.runner = Mock(side_effect=[
            {"ids": [STORY["id"]], "stories": [STORY]}, {"stories": []}
        ])
        publisher.update = Mock()
        publisher.main_sha = Mock(return_value="a" * 40)
        publisher.document = Mock(return_value=({"articles": []}, "d" * 40))
        publisher.stage = Mock(side_effect=[[article()], []])
        publisher.open_publication_records = Mock(return_value=[])
        publisher.build_and_merge = Mock(side_effect=PublicationBaseChanged())
        publisher.execute()
        self.assertEqual(publisher.build_and_merge.call_count, 1)
        self.assertEqual(publisher.results[STORY["id"]], "approval_changed")
        publisher.update.assert_called_with("blocked")

    def test_failure_after_merge_keeps_article_unpublished_in_dashboard(self):
        publisher = self.make_publisher()
        publisher.runner = Mock(return_value={"ids": [STORY["id"]], "stories": [STORY]})
        publisher.update = Mock()
        publisher.main_sha = Mock(return_value="a" * 40)
        publisher.document = Mock(return_value=({"articles": []}, "d" * 40))
        publisher.stage = Mock(return_value=[article()])
        publisher.open_publication_records = Mock(return_value=[])
        publisher.build_and_merge = Mock(return_value="b" * 40)
        publisher.required_jobs = Mock(side_effect=PublishFailure("deploy_failed"))
        with self.assertRaisesRegex(PublishFailure, "deploy_failed"):
            publisher.execute()
        self.assertEqual([call.args[0] for call in publisher.update.call_args_list], ["deploying", "failed"])
        self.assertEqual(publisher.results, {STORY["id"]: "deploy_failed"})


if __name__ == "__main__":
    unittest.main()
