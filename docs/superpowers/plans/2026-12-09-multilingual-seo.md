# Multilingual SEO implementation plan

**Goal:** Deliver private staging with initial translated HTML and passing SEO for all 108 existing sitemap URLs. Production deployment requires a later user review.

**Spec:** `docs/superpowers/specs/2026-12-09-multilingual-seo-design.md` and the user's approved acceptance criteria.

**Architecture:** A browser build runs the existing translators offline, normalizes metadata and CSP, and emits language-separated HTML plus a release manifest and matching dependencies. A dedicated Worker chooses variants deterministically and passes operational requests through unchanged. Existing verification and Pages publication trigger the same generation/release process; no second content publisher.

## Constraints and review focus
- Keep public paths/query strings, styles, behavior, www redirect and application endpoints.
- Private staging must reject unauthenticated requests before assets or origin access. No paid service or subscription changes.
- Missing/invalid language defaults to EN, never cookies or Accept-Language. Cache identity includes the language and deployment; HTML is not stored in a path-only cache.
- Preserve source executable scripts exactly; regenerated CSP must match serialized inline bodies. Do not prerender widgets or create checkout/newsletter side effects.
- Future sitemap entries and Briefings must be discovered automatically. Bundle JS/CSS/JSON/feed dependencies with HTML.
- Staging failure is closed; production artifact failure uses untouched origin with no-store. Never fall back across languages within generated assets.
- Preserve Schedule's browser redirect while correcting its initial HTML independently. Cover public multilingual explainer/report pages beyond the baseline sitemap.

## Tasks
1. [ ] Write failing routing/auth/fallback tests and raw HTML validator tests. Run and record RED.
2. [ ] Implement `seo/worker.mjs`, dedicated staging/production configuration, deterministic language selection and isolated assets. Run tests GREEN.
3. [ ] Implement `scripts/build-multilingual.cjs` and `scripts/check-multilingual.cjs`, rendering from local source with outbound requests blocked. Run all sitemap artifacts through independent raw parser checks and fresh no-JS contexts. Prove a synthetic future article is discovered.
4. [ ] Integrate generation/validation into existing `verify-tools.yml`; prepare a Pages-success release workflow with protected production environment and default-off activation. Add an exact-commit SEO publication gate to the existing Briefing publisher only when SEO release is enabled. No workflow activation or production deploy in this task.
5. [ ] Deploy authenticated private staging only. Validate all 108 raw responses, interleaved languages, endpoint isolation, desktop/mobile interactions and production visual comparisons. Run existing suites, record pre-existing failures separately.
6. [ ] Fresh code review, correct important defects, final staging report, architecture/changed files/deployment/cost/rollback documentation. Deliver working staging URL and access instructions. Stop for user review before production.

## Ledger
- 2026-12-09: User approved architecture and autonomous implementation/staging. Explicitly prohibited production until acceptance and review.
- Current branch `fix/multilingual-seo` based on `origin/main` 4a8b453. Existing untracked user skill/planning files preserved. Git metadata mutation required sandbox approval.
- Prior baseline was run while switching code version; rerun suites on pinned latest main before attributing failures.
