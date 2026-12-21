# TopTechSolutions — Phase 5: International keyword mapping

## Scope and baseline

Based on `TopTechSolutions-Phase-4-Complete.zip` (267 original files). React 19, Vite, React Router, Tailwind CSS v4, Express 5 SSR, MariaDB, JavaScript/JSX and the existing design, CMS, permissions and publication workflow are retained. No new dependencies, deleted source files, changed historical migrations, reset, reseed, or production database access. Phases 0–5 are delivered as source; deployment/integration acceptance remains pending.

## Keyword mapping

The source defines 31 distinct editorial targets: the 16 exact user-specified homepage/service keywords and 15 industry page targets. The 13 industry keywords come from the first keyword of the original `database/seeds/growth.js` industry entries. The two additional targets follow the existing fintech/manufacturing industry pages in `database/seeds/design.js`. Existing industry assignments are never overwritten. These are editorial targets, not researched volume estimates or promises of ranking. Other pages, guides, projects and custom records are not automatically assigned keywords without specific direction; they remain editable in the keyword manager and are included in duplicate checks.

### Homepage

| URL | Focus keyword |
|---|---|
| `/` | custom software development company |

### Service

| URL | Focus keyword |
|---|---|
| `/services/custom-software-development` | custom software development services |
| `/services/web-application-development` | web app development company |
| `/services/mobile-app-development` | mobile app development services |
| `/services/ecommerce-development` | custom ecommerce development |
| `/services/saas-development` | SaaS development company |
| `/services/mvp-development` | MVP development for startups |
| `/services/ai-automation` | AI automation services |
| `/services/cloud-devops` | DevOps consulting services |
| `/services/it-consulting-support` | IT consulting for small business |
| `/services/seo-services` | technical SEO services |
| `/services/digital-marketing` | digital marketing agency for small business |
| `/services/social-media-management` | social media management services |
| `/services/facebook-ads` | Facebook ads management services |
| `/services/instagram-ads` | Instagram ads agency |
| `/services/reels-production` | short form video production services |

### Industry

| URL | Focus keyword |
|---|---|
| `/restaurant-website-design` | restaurant website design |
| `/salon-spa-website-design` | salon website design |
| `/education-website-development` | school website design |
| `/ecommerce-website-development` | ecommerce website development |
| `/healthcare-clinic-website-design` | clinic website design |
| `/real-estate-website-design` | real estate website design |
| `/startup-saas-website-design` | saas website design |
| `/small-business-website-design` | small business website design |
| `/professional-services-website-design` | law firm website design |
| `/fitness-gym-website-design` | gym website design |
| `/hotel-travel-website-design` | hotel website design |
| `/nonprofit-website-design` | nonprofit website design |
| `/portfolio-personal-brand-website` | portfolio website design |
| `/fintech-software-development` | fintech software development |
| `/manufacturing-website-development` | manufacturing website development |

## One-time upgrade and data preservation

Upgrade ledger identifier: `2026-12-international-keyword-map-v1`. It runs after the Phase 1 architecture upgrade in the existing transaction and `content_upgrades` ledger. It does not execute a database reset or seed on an existing site.

- Reuses `services.focus_keyword`, `pages.focus_keyword` and the existing keyword manager fields from migrations 012 and 013. **No new migration is necessary.** All migrations 001–016 are unchanged byte-for-byte.
- Only records at exact mapped paths are targeted. No new or missing pages are created, and no legacy solution URLs are assigned new keywords.
- Fills strictly empty fields only, except fields with a recorded prior keyword edit/clear in the retained audit history. Existing non-empty values (including differing keywords and whitespace) are retained verbatim. Empty fields without audit evidence are treated as unset. Audit retention or manual database changes may mean earlier intentional clears cannot be distinguished; review the preflight before deployment.
- Internal-only changes preserve `updated_at`, publication dates, statuses, revision records, public modification dates, pricing, settings, and media. No admin-authored descriptions or metadata are rewritten.
- The default custom software direct answer now includes the natural British equivalent “bespoke software development” and remains within 40–60 words. Only a NULL (source-default) introduction is materialized by the one-time upgrade, with its public modification date advanced. An explicit custom introduction, including an empty string, remains untouched. No new geographic URLs, repetitive region pages or hidden keyword text.
- The keyword manager lists planned versus assigned keywords, including aligned, differing/retained, unassigned, previously cleared and missing targets. “Use suggestion” only fills the local editor; explicit Save is required to write it. The existing content read/write permissions and CSRF controls are retained. Saving a keyword now locks the row, checks the expected value, and records the update and audit event in one transaction.
- Exact normalized duplicate targets are reported across services, pages and projects, including drafts, noindex pages, scheduled articles and known legacy redirect records. Conflicts are **not** automatically corrected: that could overwrite an administrator's decisions. Known Phase 1 aliases are labelled legacy; custom redirects/other canonical settings still require review. Exact keyword equality is not semantic cannibalization analysis.
- The new map is private planning data. No meta-keyword tags, keyword stuffing, public pricing changes, automatic title/description rewriting or additional indexable landing pages.

## Deployment on an EXISTING database

Back up the MariaDB database, `.env`, persistent media uploads and the previous application. Deploy to a staging copy first. Use Node.js >=22.22.0 (or a compatible newer LTS) and the existing project configuration. Never run seed or reset commands on production. The standard CMS upgrade command includes initial seeding only for an empty install; confirm that the configured database contains the existing homepage before calling it.

```bash
npm ci
npm run build
npm run migrate:status
npm run migrate
node server/src/cli/phase5-check.js
```

The read-only preflight expects the Phase 1 upgrade and migrations 012–016 to have been applied. If a previous phase is missing, finish that phase's upgrade on a staging copy and review the prior instructions. If using the new code to catch up directly, the existing `cms:upgrade` runner applies all pending upgrades in sequence, including Phase 5. Review earlier phase preflights first.

The preflight lists each approved keyword, current database value, publication/noindex status, missing records and projected exact duplicate targets. Review any deliberately cleared or conflicting target. After review, on the verified existing database:

```bash
npm run cms:upgrade
node server/src/cli/phase5-check.js
npm start
```

Production startup also runs pending migrations and upgrades. The upgrade ledger prevents a second application. Do not delete the ledger row to rerun this upgrade. Later changes should be made through **Admin → SEO → Keyword manager**. Post-upgrade the same check shows current duplicates and remaining unassigned targets for manual review. The check does not send notifications or alter records.

## Test steps

```bash
node --test scripts/*.test.mjs
node scripts/verify-phase1.mjs https://your-staging-domain
node scripts/verify-phase4.mjs https://your-staging-domain
```

The Vitest integration suite (`npm run test:server`) requires a dedicated disposable MariaDB test database; it resets that isolated test database in global setup, so never point it at production. A new integration case `server/tests/keyword-map.test.js` checks the real upgrade and rolls back its fixture transaction. Browser, production build, real database upgrade, actual crawler access and external IndexNow acceptance remain to be tested in your environment.

Manual checks after deployment:
1. Confirm the upgrade ledger has exactly one entry for the Phase 5 identifier; repeat the read-only report and verify unchanged records.
2. Confirm all existing targeted blank fields have their intended keyword unless they were protected. Compare any differing assignments with the backup before editing.
3. Confirm homepage, 15 services and industries retain their expected paths; investigate missing URLs rather than recreating them automatically.
4. In Admin > SEO, search for a target, use its suggestion, and verify it is not saved until Save is pressed. Create a temporary duplicate on the staging site and confirm both records appear in the warning; revert it. Verify unauthorized changes are rejected and concurrent stale edits return conflict.
5. Verify a custom introduction is unchanged, a default custom software introduction includes the British synonym, and private focus/secondary keywords are absent from public API payloads and head metadata.
6. Check the canonical redirects, published SSR content, sitemap and 404 behavior, scheduled blog dates, disabled Packages visibility, approved-only prices, draft FAQ exclusions, admin accounts, media and existing settings.
7. In production, verify the correct domain, Search Console/Bing verification, robots.txt and actual CDN/host/firewall rules, IndexNow key acceptance (if enabled), and mobile/desktop Core Web Vitals. Do not assume indexing, AI citations or ranking improvements are guaranteed.

## Executed checks and outstanding limitations

- 52/52 dependency-free regression tests passed (44 prior tests + 8 new Phase 5 tests).
- JavaScript/JSX/MJS/CJS syntax parsing: 166 files, 587 literal relative import paths checked, zero issues. The global TypeScript parser was used solely as an offline syntax-check tool; no TypeScript code or dependency has been added.
- Existing migrations, package manifests/lockfile and original unrelated source files unchanged. ZIP integrity checked during packaging.
- `npm ci --offline --ignore-scripts --no-audit --no-fund` failed with ENOTCACHED for zod; local Node v22.16.0 also falls below React Router's >=22.22.0 requirement. Full Vite/SSR compilation and database/browser integration tests have NOT been executed. Actual production keywords and conflicts cannot be verified without its database. The supplied map itself has no exact normalized duplicates.
- No live deployment, production DB write or search engine submission was performed.

## Final project checklist and approvals

- Phase 0: audited baseline (static).
- Phase 1: canonical service routes and redirects, relationships and hierarchy (source).
- Phase 2: cards, thumbnail handling, editable pricing/FAQ fields (source; pricing not approved).
- Phase 3: admin content generator and keyword management (source; paid AI disabled by default).
- Phase 4: technical SEO, structured data, answer-first content, search/training controls, IndexNow (source; external activation/testing pending).
- Phase 5: map, one-time initialization and reporting (source; database application pending).

Still required: confirm production domain and actual US/Europe coverage; approve prices and payment/third-party costs; verify company-specific scope, technologies, project timelines, support terms, project evidence/portfolio images, marketing and AI/data-handling claims; review service starter copy, image alt text, legacy content and any keyword conflicts; confirm training-crawler preferences and optional AI budget; configure IndexNow if desired. No fabricated business facts are introduced by Phase 5. See prior phase README/TODO files for detailed limitations. The final code is ready for staging validation, not certified production-ready.
