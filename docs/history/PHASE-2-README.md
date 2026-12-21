# Phase 2 — Card imagery and service fields
Baseline: Phase 1 complete ZIP. No reset or reseeding. Migration 012 only adds columns; no content upgrade is needed because safe defaults apply automatically. Existing upgrade ledger is unchanged.

## Deploy to staging
Back up database, environment and uploads. Run `npm ci`, `npm run build`, `npm run migrate:status`, `npm run migrate`, `npm run cms:upgrade`, `npm start`. Use existing environment and database. Run `node --test scripts/*.test.mjs` and `node scripts/verify-phase1.mjs https://your-staging-domain`.

## Acceptance checks
- Admin > Services: open an existing record, verify no price is shown by default; save approved min/max/currency/unit with visibility off, ensure public API and SSR do not disclose amounts. Enable visibility, confirm same range on solution cards, service cards and details. Try reversed or zero range with visibility enabled; expect 422. Disable visibility again.
- Add a draft FAQ and published FAQ, save, check only published FAQ appears in service detail HTML and public API. Unpublish service and confirm Phase 1 visibility controls still work.
- Upload a service image and describe the actual image; confirm it overrides built-in art in both catalogues. Check mobile widths 320, 375, 390, tablet and desktop, image loading, keyboard navigation, and text contrast. Existing photo/logo and icon-only utility components are retained. Thumbnail fallback is illustrative, not actual client work.
- Check challenge, industry, service, article, project, related-content, process, package and lead sections. Existing image assets and article schedules should remain intact. No new figures are stored or approved by this release.
- Verify admin edits survive restart and upgrade; verify old URLs, hidden Packages and scheduled blogs remain correct.

## Pricing proposals (not inserted into database)
Research accessed 2026-12-09. Clutch 2026 guides: https://clutch.co/developers/pricing ; https://clutch.co/web-developers/pricing ; https://clutch.co/developers/ecommerce/pricing ; https://clutch.co/seo-firms/pricing ; https://staging.clutch.co/agencies/social-media-marketing/pricing . Suggested agency planning rate USD 25–49/hour, subject to approval, not a guarantee of scope. Marketing spend, hosting, licences and tax excluded. All services remain Custom quote until explicitly approved.

## Limitations
Dependency-free tests and syntax parsing only; no production build, browser screenshots, MariaDB migration execution or deployment verified. Thumbnail coverage targets editorial and commercial content cards; small technology marks, FAQ accordions, contact utility tiles and identity cards retain their appropriate icons/photos. Existing bento and editorial composition retained. Some generic fallback illustrations are reused by subject; bespoke imagery for each individual CMS entry is not supplied. Phase 3 generator/keyword manager and Phase 4 structured data are deferred.
