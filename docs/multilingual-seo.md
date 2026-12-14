# Multilingual HTML delivery

Status: **production activation approved and in progress, 14 December 2026**. The production evidence report records the live acceptance result and exact deployment identifiers. DNS, www redirect rules, application Workers and subscriptions are outside this release.

## Architecture and root cause

GitHub Pages serves the same static English document regardless of the query string. Existing page translators and `assets/i18n.js` subsequently update the DOM, so the browser showed a correct Romanian/French canonical while the initial HTTP response did not. The original Cloudflare response was `DYNAMIC`; there were no apex Worker routes, cache rules or Page Rules causing the defect.

`scripts/build-multilingual.cjs` discovers all sitemap paths and additional public root HTML, excluding noindex and refresh redirects. A local Chromium server executes the existing translators in EN/RO/FR, blocks external requests, operational widgets and runtime-only cinematic components, then preserves the source executable scripts for normal hydration. It normalizes canonical/hreflang, HTML language, OG and Twitter metadata and Article/CollectionPage structured data. It removes build-origin URLs and rebuilds script CSP hashes using the existing `tools/csp_meta.py` implementation.

The output contains 123 variants for 41 paths: the 38 sitemap paths plus the public ServiceWatch explainer/report and legacy Tools page. No content source or second article publisher is introduced. Schedule retains its browser redirect to Contact; its initial document now has consistent language-specific metadata.

HTML lives under internal `/__localized/{language}/...` asset keys. JavaScript, CSS, local JSON, images/media, downloadable samples, sitemap and Briefing RSS are packaged in the same immutable Workers asset deployment. The compiled entry module contains the discovered route manifest; a JSON environment binding was deliberately avoided because it exceeds Cloudflare's per-binding size limit. Source content and public `?lang=en|ro|fr` URLs remain unchanged.

`seo/worker.mjs` serves only known public pages/dependencies for GET/HEAD. It passes other production methods, paths and hosts to the original request unchanged. The eventual route is **`weownit.net/*` only**, never `*.weownit.net/*` or www. The existing www 301 rule continues preserving path/query, and checkout/admin/ServiceWatch subdomains remain independent.

## Cache and failure behavior

- Language selection depends only on the supported `lang` query parameter. Missing/invalid values select English for initial HTML. Existing client language preferences remain available during browser hydration.
- The internal asset pathname contains the language; the binding selects the current immutable deployment. Cookies, Authorization, Range and conditional validators are not forwarded into the asset lookup.
- HTML and dependencies return `Cache-Control: no-store`; HTML also returns `Content-Language`. Origin ETag/Last-Modified validators are removed. A tracking query is retained in the browser URL but omitted from canonical metadata and the asset lookup.
- A missing/failed asset in production falls back to the untouched origin request with `no-store` and `X-SEO-Fallback: origin`. This restores the original English-first behavior temporarily instead of serving a different generated language. An unavailable origin returns 503/Retry-After.
- Staging fails closed. Authentication runs before asset access; unknown/operational paths return 404 and non-GET/HEAD methods return 405. Every staging response is no-store/noindex. Direct internal artifact URLs return 404 after authentication.

## Staging access and evidence

URL: https://weownit-seo-staging.vlad-network-security.workers.dev/?lang=ro

Private HTTP Basic credentials are in `.local-release/seo-staging-access.txt` (ignored by Git, mode 0600). They are intentionally absent from this document and public reports. The browser prompts for a username/password. No Access subscription or new service was added.

See [validation report](reports/multilingual-seo-validation.md), [raw baseline](reports/multilingual-seo-before.json), [raw staging results](reports/multilingual-seo-staging.json), [browser results](reports/multilingual-seo-browser.json) and [delivery checks](reports/multilingual-seo-delivery.json).

## Build and verification

The existing CI browser job installs pinned Playwright. Locally set `WIT_PLAYWRIGHT_MODULE` to an installed Playwright/Playwright Core module and, if necessary, `WIT_CHROMIUM_PATH` to an existing Chromium executable.

```bash
python3 tools/build_security_briefing.py --check
node scripts/build-multilingual.cjs
node scripts/check-multilingual.cjs
node --test tests/*.test.cjs tests/multilingual-routing.test.mjs worker/test/*.test.mjs
python3 -m unittest discover -s tests -p 'test_*.py'
```

`check-multilingual.cjs` checks raw HTML independently with Python, visits every variant with JavaScript disabled, verifies translations and rejects localhost URL leakage. It also checks mobile hydration and script CSP. A synthetic new Briefing path is covered by discovery/routing tests; adding a new article requires no route edit.

For remote acceptance, provide a file containing the HTTP Authorization header (`Basic ...`) and a separate credentials file containing `username:password`. Keep these outside Git.

```bash
python3 tools/multilingual_seo.py --base https://weownit-seo-staging.vlad-network-security.workers.dev --auth-file /private/auth-header --output /tmp/staging.json
python3 tools/check_seo_delivery.py --base https://weownit-seo-staging.vlad-network-security.workers.dev --auth-file /private/auth-header --output /tmp/delivery.json
SEO_CREDENTIALS_FILE=/private/credentials node tests/browser/multilingual-staging.smoke.cjs
```

Set `SEO_COMPARE_PRODUCTION=true` only for an intentional migration review. It adds desktop/mobile screenshots against live production. Future automatic releases deliberately omit that comparison because new content should differ from the previous production version. All writes/third-party calls in the browser test are intercepted; Contact success is synthetic, and no real payment or email is created.

## Existing workflow integration and activation requirements

The existing `verify-tools.yml` browser job now builds, validates and uploads one `multilingual-release` artifact from the exact checkout. Its staging/production delivery jobs consume that same artifact. Existing Briefing approval, generation, PR/merge and GitHub Pages publication remain the only content publication pipeline.

The owner accepted staging and approved production deployment. PR #182 merged as `97a45b5bffb27475db16a53ecfe1fa7fe4a5390e`. The following configuration is applied:

1. The `seo-production` GitHub environment permits only the main branch. Owner approval covers initial activation; no additional per-article deployment review is introduced.
2. The staging secret is already set to the staging `username:password`. Existing `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets are reused; the token needs Worker/assets/route write access for this account/zone. No new paid service is required.
3. `SEO_STAGING_AUTODEPLOY=true` and `SEO_PRODUCTION_ENABLED=true` enable the approved release and future automatically generated Briefings.
4. Main pushes that affect public content run **Verify local security tools**. A manual dispatch on main uses the same pipeline. Production waits for staging acceptance and the exact commit's Pages build/deploy, backs up the current SEO route/version, then activates the apex-only route and audits all sitemap URLs. Activation/audit failure triggers scoped rollback. The raw auditor allows a shared 60-second readiness window for route/revision propagation. Once a response carries the requested revision, incorrect SEO fails immediately; an asset fallback also fails immediately. Persistent failure still stops deployment and rolls back. Production audit and pre-activation snapshots are retained in the run's evidence artifact for 30 days. Later pushes cannot cancel a main release halfway through activation.

After activation, automatically published Briefings follow the same build automatically. The publisher additionally waits for the exact merged SHA's successful `seo-production` job before marking an article published in the private dashboard. A failed stage/release leaves publication incomplete rather than reporting false success.

The generated production config has no route and has workers.dev/preview URLs disabled by default. Only the gated production job adds the route. Generating artifacts or deploying private staging cannot attach production traffic.

## Costs and operational limits

Cloudflare reports the account's existing default usage model as `standard`. Billing subscription details are unavailable to the connected token (`billing:read` missing), so an account-specific bill cannot be asserted. No subscription endpoint was written.

The Worker bundle is approximately 10.23 KiB (3.25 KiB gzip); 257 packaged files occupy roughly 12 MiB. No database, KV, AI, queue, browser service or paid logging is used at request time. Browser generation runs in existing CI/local Chromium. Observability persistence is disabled.

All staging requests run the Worker first for authentication, including asset requests. Production currently uses the same conservative routing. Count **total HTTP requests**, not page views, in estimates. Cloudflare's current Standard pricing includes 10 million requests and 30 million CPU ms per account/month; overages are $0.30/million requests and $0.02/million CPU ms. At an assumed 1 ms CPU/request, 100,000 additional total requests cost approximately **$0.032 if entirely above the account's included allowances**, or $0 incremental while covered. Existing account traffic shares the allowances. Free-plan limits, if applicable, are 100,000 Worker requests/day; this implementation does not upgrade the plan. [Cloudflare pricing](https://developers.cloudflare.com/workers/platform/pricing/)

The validation report includes measured staging invocation/error/CPU data from Cloudflare GraphQL, rather than assuming static asset requests are free when they invoke the Worker. [Metrics API](https://developers.cloudflare.com/analytics/graphql-api/tutorials/querying-workers-metrics/)

## Rollback

Rollback was rehearsed on an isolated `/__seo/rollback-6c45b00` production URL: attach the unrouted candidate, verify its guard response, delete only the temporary route, and verify origin HTML and the original route list are restored. See [rehearsal evidence](reports/multilingual-seo-rollback-rehearsal.json). Four unit cases cover first activation, previous-version restore, unrelated-route protection and missing-version refusal.

For production rollback:

1. Set `SEO_PRODUCTION_ENABLED=false` to stop subsequent automated SEO deployments and return the publisher to its prior delivery gate. Cancel any active/queued SEO release before manually restoring routing so it cannot race the rollback.
2. List the zone's Worker routes and remove **only** the route with pattern `weownit.net/*` and script `weownit-seo`. The existing GitHub Pages origin immediately resumes serving the site. Leave www redirect rules, DNS, application Workers/custom domains, Stripe and newsletter configuration untouched.
3. Verify apex GETs and the www 301 with path/query preservation. The original client-side translations remain functional; the initial-English SEO defect will return until the fixed delivery is restored.
4. For a release-specific problem, redeploy the previous validated Worker/assets version instead of removing routing. Keep the matching HTML and dependencies together; do not roll back one side alone.

Preferred helper (uses the saved pre-activation snapshot; credentials stay outside Git):

```bash
gh variable set SEO_PRODUCTION_ENABLED --body false
python3 tools/seo_release.py rollback --backup .local-release/seo-production-activation-before-20261214.json --wrangler-auth
```

For this first activation, the helper removes only `weownit.net/*` owned by `weownit-seo`. For subsequent release snapshots containing an existing SEO route/version, it restores the prior matching Worker/assets deployment. It does not modify unrelated routes.

Equivalent Cloudflare API operations (substitute the actual SEO route ID; never reuse an application route ID):

```text
GET    /zones/5aa6d55e7c6dd9e8ad3b7eecb4997b20/workers/routes
DELETE /zones/5aa6d55e7c6dd9e8ad3b7eecb4997b20/workers/routes/<SEO_ROUTE_ID>
```

Staging can independently be disabled through the `weownit-seo-staging` workers.dev setting, rotated via its `STAGING_AUTH` secret, or deleted after review. These actions have no production route to affect.

## Changed files

| Area | Files |
| --- | --- |
| Delivery | `seo/worker.mjs`; generated/ignored `seo/.generated/entry.mjs`, manifest, configs and assets |
| Build and acceptance | `scripts/build-multilingual.cjs`, `scripts/check-multilingual.cjs`, `tools/multilingual_seo.py`, `tools/check_seo_delivery.py`, `tools/check_seo_production.py`, `tools/seo_release.py`, `tools/wait_seo_pages.py` |
| Existing automation | `.github/workflows/verify-tools.yml`, `.github/workflows/briefing-publish.yml`, `tools/briefing_publish.py` |
| Regression tests | `tests/multilingual-routing.test.mjs`, `tests/multilingual-discovery.test.cjs`, `tests/test_multilingual_seo.py`, `tests/test_seo_release.py`, `tests/test_briefing_publish.py`, `tests/browser/multilingual-staging.smoke.cjs` |
| Current design compatibility | Runtime cinematic Products/Briefing enhancement remains in the original scripts; generation keeps translated semantic content and prevents duplicate enhancement. Current main navigation, mobile tests, HTML, CSS and design assets are preserved. |
| Publication exclusions | `.gitignore`, `_config.yml` exclude artifacts, credentials and Worker source |
| Evidence | This document, the approved design/plan and `docs/reports/multilingual-seo-*` |
