# Multilingual SEO: before and after validation

**Result: private staging passes acceptance. Production has not been deployed or routed to the SEO Worker.** The after column below refers to private staging, not a production change.

Staging: https://weownit-seo-staging.vlad-network-security.workers.dev/?lang=ro

HTTP Basic credentials: [private local access file](../../.local-release/seo-staging-access.txt). Credentials are ignored by Git and absent from public reports.

| Initial HTTP response check | Production before | Private staging after |
| --- | ---: | ---: |
| Canonical | 35/108 | 108/108 |
| HTML language | 36/108 | 108/108 |
| Reciprocal hreflang / x-default | 102/108 | 108/108 |
| Open Graph locale | 6/108 | 108/108 |
| Open Graph URL | 35/108 | 108/108 |
| HTTP 200 without redirects | 108/108 | 108/108 |

Staging also passes 108/108 for title, description, OG title/description and applicable structured data. Every raw result contains the same final release revision; validation retries only transient fetch/revision-propagation failures, not incorrect SEO. All 108 final responses passed without such retries.

## Root cause and alternatives

GitHub Pages ignored the language query when choosing the source document, returning English HTML. Existing translators and `i18n.js` corrected content, document language and metadata only after JavaScript executed. All 36 production paths had identical visible text across EN/RO/FR in the baseline. A sampled Romanian response was `CF-Cache-Status: DYNAMIC`; no apex Worker, cache rule or Page Rule was responsible.

HTMLRewriter was evaluated: it could correct small metadata fields, but reproducing the site's distributed content renderers at the edge would create a second translation implementation. Static language directories alone cannot route GitHub Pages query strings. The implemented solution generates translated HTML using the existing translators, then selects the language through a small dedicated Worker while preserving public URLs.

## Content, design and interactions

- **117/117 variants**, covering 39 public paths, checked in Chromium with JavaScript disabled. These include all 108 sitemap URLs plus the public ServiceWatch explainer/report and legacy Tools page. Translated titles/headings/descriptions are present before hydration. Proper names remain unchanged where appropriate.
- **42/42 hosted browser journeys** passed across EN/RO/FR at 1440px desktop and 390px mobile widths. Home, Store, Tools, Contact, Briefing listing/article and ServiceWatch explainer retain layout and interaction behavior.
- Tools local comparisons and JSON download passed; Briefing search/filtering passed; navigation/menu controls passed; six Contact success scenarios used intercepted synthetic delivery. Real emails/payments created: **0**.
- **10/10 production/staging screenshot comparisons** passed for Home, Store, Tools, Contact and Briefing at both widths in English. Changed pixels above the 20-channel threshold: **0%** in every comparison; heading geometry differed by no more than 1px. EN/RO/FR interaction/overflow checks passed separately.
- Source executable scripts are retained and CSP hashes regenerated. Generated-artifact mobile rehydration and CSP checks passed. Fresh review found a local-build-origin link leak in the ServiceWatch explainer; a regression reproduced it, URL normalization fixed it, and both artifact scans and hosted link checks now pass.
- Existing stale Home/Products navigation assertions were updated to the already deployed menus, without changing page navigation. The older homepage browser test’s obsolete absolute coordinates were replaced by section ordering/spacing/first-screen checks; the new migration test checks exact screenshots against current production. An existing Briefing generator mismatch was normalized: only cache-query versions for site.css, chatbox.css and chatbox.js changed in briefing.html; asset bytes and layout did not change. The required generation check now passes.

## Production protection and cache isolation

Unauthenticated/incorrectly authenticated staging page, asset and sitemap requests return 401 before asset access. Authenticated operational/internal paths return 404; writes return 405. Every staging response is no-store/noindex. Five HEAD checks and three invalid/missing-language checks passed. Thirty interleaved language requests with conflicting cookies/Accept-Language passed across Home, Store, Tools, Contact and Briefing. No path-only or cookie-dependent HTML cache is used.

The existing www redirect still returns **301**, preserving nested path, `lang` and tracking query. Cloudflare confirms redirect ruleset version 1 remains unchanged, enabled with query preservation. Checkout health remains configured. Existing application Worker source, application domains, DNS, Stripe/newsletter settings and ServiceWatch/admin endpoints were not modified. The apex Worker route list is still empty.

## Tests and automation

- Complete Node regression suite: **661/661 passed**, using controlled concurrency and the Python executable alias required by existing XML adapters.
- Python suite: **63/63 passed**.
- Existing browser suites also passed: Change Confidence, direct Tools, Security Briefing, all-page CSP, Store and Contact. See [compatibility results](multilingual-seo-existing-browser.json).
- Existing Briefing generated-output check: **35 outputs passed**. Existing script-CSP check: **41 pages passed**. Workflow YAML parsing and git whitespace checks passed.
- Synthetic future-article discovery and routing tests pass: no manual article route list is introduced.
- The existing verify-tools workflow now generates one release artifact and feeds it through authenticated staging, the exact commit's GitHub Pages gate and the default-disabled production job. The existing publisher waits for the exact merged SHA's SEO production success after activation. It does not mark a failed release published.
- Staging GitHub secret `SEO_STAGING_AUTH` and `SEO_STAGING_AUTODEPLOY=true` are configured. `SEO_PRODUCTION_ENABLED` is unset. Workflow changes are on `fix/multilingual-seo`; they have not been merged or run on GitHub in this task. There is no second content publisher and no per-article manual route maintenance.
- The initial visual comparison against old production is opt-in (`SEO_COMPARE_PRODUCTION=true`), so future intentionally changed content will not block automatic publishing.

## Usage and cost

Cloudflare GraphQL reported **2,435 staging requests, 0 runtime errors**, CPU p50 **0.437ms** and p99 **2.220ms** at the saved sample. See the [usage evidence](multilingual-seo-usage.json). Approximately 220 assets occupy 11 MiB; the Worker dry-run bundle is 9.31 KiB / 3.01 KiB gzip. No paid runtime browser, AI, database, KV or logging is introduced.

The account's existing default usage model is `standard`; billing subscription details are not readable with the connected token. No subscription was changed. At current Standard overage rates and an assumed 1ms CPU per total HTTP request, 100,000 additional requests would cost about **$0.032 if entirely beyond shared included allowances**, or $0 incremental while covered. All asset requests invoking the Worker must be counted. This is a usage estimate, not an account bill. [Cloudflare pricing](https://developers.cloudflare.com/workers/platform/pricing/)

## Release identification and next step

- Final static revision: `30dcd0ec38b31a22b5cc`.
- Staging Worker version: `655ef4eb-bf1e-46f1-8a71-6816828a9c6a`.
- Staging deployment: `14a5c584-9ea5-4f30-8d3c-1dae0774f48a`.
- Source baseline: `4a8b453ca5a87ea913bd31a20f4d135a6f0f8aaf` plus this branch's implementation changes.

**Await the owner's staging review before production activation.** The implementation, changed-file inventory, deployment requirements, cache/failure behavior and rollback steps are in [the architecture/runbook](../multilingual-seo.md). Rollback after a future production activation removes only the newly added apex SEO route, leaving www and all application Workers intact. No production rollback is currently necessary.

Machine-readable evidence: [before](multilingual-seo-before.json), [after staging](multilingual-seo-staging.json), [hosted browser checks](multilingual-seo-browser.json), [delivery/auth/cache checks](multilingual-seo-delivery.json). Screenshots remain in `seo/.generated/browser-evidence/`.
