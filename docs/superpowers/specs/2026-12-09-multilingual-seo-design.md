# Multilingual initial HTML correction

## Intent and constraints
Return language-specific canonical, document language, reciprocal hreflang, Open Graph, structured data and translated visible content in the first HTTP response for every sitemap URL. Preserve the existing design, `?lang=en|ro|fr` URLs, www 301 and all operational endpoints. Validate on authenticated staging before production. No new paid service.

## Evidence
GitHub Pages serves one English source file irrespective of query parameters. `assets/i18n.js` and page-specific translation scripts update content and metadata only after JavaScript executes. Cloudflare has no apex Worker, no cache rules and no Page Rules; a RO HTTP response was 200 with `CF-Cache-Status: DYNAMIC`. The www redirect is a separate enabled Cloudflare 301 rule preserving path and query. Production sitemap has 108 URLs; the initial checkout has 66 and must be updated before implementation.

## Approaches
1. HTMLRewriter alone: compact metadata correction, but existing translations are distributed between page scripts and generated Briefing data. Reimplementing all those renderers at the edge risks divergent content and maintenance. Useful for small metadata adjustments, insufficient alone for this scope.
2. Static language directories alone: complete translated responses, but GitHub Pages does not route query parameters to different files. Public directory URLs would change the established language URL scheme.
3. Recommended: build static EN/RO/FR HTML using the existing translators, and route the established public URLs to isolated language assets in a dedicated Worker. This preserves current URLs and design and makes translation defects testable before release.

## Proposed implementation
- Generate every variant from the sitemap and current repository source with a local headless browser. Block all external requests, submissions and operational widgets during generation; preserve source scripts for normal client behavior. Normalize metadata and regenerate CSP hashes after serialization. Validate each artifact without JavaScript.
- Serve generated HTML, its matching sitemap, translation JavaScript, CSS, local JSON and Briefing RSS dependencies from one atomic Workers asset deployment. Keep large media on the existing origin. Do not mix newly published mutable translation assets with the prior HTML release. Configure exact `.html` handling. Discover indexable HTML independently of the sitemap as well (for example ServiceWatch’s public explainer), while retaining the complete 108-URL baseline. Only GET/HEAD requests for discovered indexable public pages are served by this Worker; other requests pass to the existing origin. Use an apex-only route, leaving www and other subdomains untouched.
- Select language only from a supported `lang` query parameter; missing/invalid language uses EN consistently. Never vary response by cookie or Accept-Language. Internal asset paths include the language. Return explicit language headers and conservative HTML caching; do not introduce a shared path-only HTML cache.
- Stage the same artifacts behind mandatory authentication and noindex/no-store. Validate all 108 URLs, repeated interleaved languages, JavaScript-disabled content, metadata, CSP and representative browser interactions. Unauthenticated staging requests must fail closed.
- Add CI regression checks and a release workflow tied to successful GitHub Pages publication of main, using that exact commit. Every future Briefing publication thereby builds and validates new variants automatically. The existing Briefing publisher must wait for the exact merged commit’s SEO release check before marking publication completed. Do not mark a release successful without the SEO release check.
- Record baseline and after reports per URL, route/version identifiers and rollback commands. Roll back by removing only the newly added apex SEO route, immediately restoring GitHub Pages behavior; retain the existing www redirect and application Workers.

## Builder review decisions
- Include discovered indexable pages beyond the supplied 108-URL sitemap, preserving the 108-URL validation report.
- Schedule is currently in the sitemap with inconsistent canonical/hreflang; the proposal is to self-canonicalize each language variant consistently with the user’s requirement.
- Bundle translation/script/style/JSON/feed dependencies atomically, and gate automated Briefing publication on the exact SEO release SHA.

## Acceptance
All 108 existing sitemap URLs return a single self canonical, correct html language and OG locale/URL, complete reciprocal hreflang, translated titles/descriptions/main content and valid structured data in raw HTTP HTML. Representative Store, Tools, Contact and Briefing interactions still work. New synthetic Briefing articles are discovered automatically by the build. No endpoint receives a write during tests.
