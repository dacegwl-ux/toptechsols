# TopTechSolutions — Phase 4: Technical SEO, AEO and GEO

## Baseline and scope
This patch is based on the complete Phase 3 ZIP. No framework change, no new dependency, no database reset, no reseeding, no change to existing numbered migrations. Existing draft/publish workflows, card prices, administrator settings, service fields, scheduled articles and canonical redirects are retained. This package does not deploy anything or implement the Phase 5 keyword map.

## Changes
- The 15 canonical service topics have unique 45–48 word answer-first introductions and specific scope, process, price factors, timeline factors, technology considerations and one informational FAQ each. All are conditional guidance, not verified claims about deliveries, certifications, prices or schedules. Service editor fields can be edited independently. Existing non-null values win, including explicitly blank values. The original details HTML and card summary are not overwritten. The default FAQ is only used if the stored FAQ collection is NULL; existing FAQ arrays, including intentionally empty arrays and draft-only arrays, take precedence. Review the starter content before deployment. Existing published relationships supply relevant portfolio/guide/industry links; no fabricated related work is inserted. Additional services outside these 15 use existing summary/details until an editor adds fields.
- `shared/seo.js` still builds the same head during SSR and navigation. Service schema description matches the direct answer; approved and publicly visible prices alone receive AggregateOffer, with currency and billing unit. Only visible published FAQs receive FAQPage. Organization (including verified social profiles and configured coverage) and breadcrumbs are shared. No ratings, reviews, local office claims or awards. Homepage preview-only FAQ/team sections are not misrepresented as full visible lists. Google no longer shows FAQ rich results; do not expect them.
- US/Europe enquiry coverage is visible in the footer and mirrored in schema; Admin > SEO can disable it. Default enabled based on the target-market instruction. Confirm that your business can actually serve those markets. No city/country duplicate pages.
- Service images now drive OG and Twitter metadata; site default is the fallback. CMS pages use the explicit social image first, otherwise the first visible content image. The existing WebP/AVIF image pipeline and responsive sources, dimensions, and lazy loading are retained; main hero imagery is prioritized. Field performance is not measured here.
- New per-service noindex switch. The sitemap excludes drafts, future scheduled pages, redirects, service noindex, and CMS pages with a different canonical. Page lastmod uses publication/revision/SEO modification dates, not draft saves; dynamic collection-driven hubs omit lastmod rather than fabricate a timestamp. Service detail lastmod uses a dedicated public_updated_at date (initial migration date, reflecting the editorial update). Private keyword/order changes do not advance it; admin public-facing edits do. Project child changes advance the project modification date. Changes to shared footer and related content do not have independent per-route modification dates; IndexNow fingerprints include those changes. Noindex is still crawlable so bots can read its directive; maintenance mode keeps the existing blocked policy.
- `robots.txt` named groups explicitly permit public crawling for Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot and Perplexity-User; each group repeats /admin and /api/ exclusions. GPTBot and ClaudeBot have their own combined opt-in switch (default off). Robots is advisory, not access control; existing RBAC/authentication remains in force. llms.txt remains an informal published-content index, not a ranking factor.
- IndexNow defaults off. A server worker checks the current indexable public snapshots two minutes after startup and every five minutes thereafter. It detects manual publication, updates, scheduled release, unpublishing and removals (including URLs previously notified that are no longer indexable). On first enablement, all current canonical URLs are submitted. It sends only URLs and the ownership key to the fixed official endpoint, in batches of 100. Successful 200/202 fingerprints are saved in MariaDB; failures are retried on a later poll; a named database lock prevents simultaneous workers for the same host. Snapshot comparison is conservative: collection changes can trigger notices for more than one CMS page. This is notification, not guaranteed indexing. No network request occurs if disabled, key absent/invalid, global noindex or maintenance is active. Staging should leave IndexNow disabled.

## Database changes
- `015_service_editorial.sql`: additive nullable service copy fields, service noindex, public_updated_at and pages.seo_updated_at.
- `016_indexnow_state.sql`: new fingerprint table for successful submissions.
No separate content rewrite/upgrade is needed: the runtime defaults apply only to NULL fields. A prior explicit empty FAQ collection is respected. Previous one-time upgrades remain intact. No administrator content is overwritten.

## Deploy safely
1. Back up existing database, .env and persistent uploaded media. Deploy on a staging copy first. Preserve Node.js/React/Vite/Express/MariaDB stack. Use Node.js >=22.22.0 (React Router requirement).
2. From project root:
```
npm ci
npm run build
npm run migrate:status
npm run migrate
npm run cms:upgrade
npm start
```
Do not run `npm run seed` or reset the database. On managed Hostinger hosting, the existing production startup also applies migrations and upgrades.
3. Run `node --test scripts/*.test.mjs` and, on staging, `node scripts/verify-phase1.mjs https://your-staging-domain` and `node scripts/verify-phase4.mjs https://your-staging-domain`. Set the staging canonical base URL to that domain for the verifier. Use `npm run test:client` and `npm run test:server` only against the project's dedicated test database; never against production. Review SSR with JavaScript disabled and run Lighthouse desktop/mobile. Run URL inspection in Search Console and Bing Webmaster Tools and check sitemap submission. Do not interpret lab Lighthouse as field Core Web Vitals.
4. In Admin > Services, inspect each service's actual answer, scope, process, price/timing factors, technologies, FAQs, image description and related work. Confirm no unapproved pricing appears. Check that an existing saved article schedule and disabled Packages remain unchanged. Test noindex on a non-critical staging service and confirm the page remains accessible but is not included in the sitemap.
5. In Admin > SEO, set the final HTTPS canonical base URL (origin only), verify logo/social image and coverage, check training bot preference, and leave global indexing enabled for production. The provided verifier probes all eight search agent strings with ordinary HTTP and checks HTML/robots. It cannot prove real bot traffic from provider IPs. Check actual Hostinger/CDN/WAF logs, bot protection and IP-based rules separately. Do not bypass authentication or weaken private route controls. User-agent alone is not proof of crawler identity.
6. To enable IndexNow after staging, generate an ownership key with `node -e "console.log(require('node:crypto').randomBytes(16).toString('hex'))"`. Store that value in `INDEXNOW_KEY` in server .env, restart, set canonical base URL to the real HTTPS production origin, and enable the switch in Admin > SEO. Confirm `https://your-domain/<key>.txt` returns exactly the key. Inspect server logs for `indexnow_accepted` or `indexnow_rejected`. Run the verifier with INDEXNOW_KEY in your shell environment if you want it to check the ownership file. Publish/update a test-approved service or release an article and observe the worker on the next polling cycle; check participating engine webmaster tools. Disable the setting on staging; do not use an OpenAI key or any other secret for IndexNow ownership (the key file is public by protocol).

## Tests performed and limits
- 44/44 dependency-free regression tests (33 from earlier phases, 11 new Phase 4 tests).
- Static JavaScript/JSX parse and relative import resolution check; ZIP integrity and original source comparison. See manifest and test log.
- Offline `npm ci` attempted; failed on uncached zod package (ENOTCACHED). Local Node is 22.16.0; project React Router requires >=22.22.0. Native production build, Vitest, live SSR browser, migrations against MariaDB, and real IndexNow submissions remain unverified.
- Attempted live robots.txt and sitemap retrieval via web browsing; unavailable. Direct curl DNS lookup also failed. Cannot certify host/CDN/WAF crawler access or live indexing. The live site was not modified.

## TODO — Facts and approvals required (not published as TODO placeholders)
- Confirm final production domain, real US/Europe service coverage, legal company name, approved contact information, logo and verified social accounts. Confirm whether to permit training crawlers.
- Custom software: supported business systems, integrations, migration and maintenance terms. Web apps: actual stacks, supported browsers, testing and hosting. Mobile apps: actual Android/iOS frameworks, device test and store submission scope.
- Ecommerce: supported payments, fulfilment, tax and commerce platforms. SaaS: tenant isolation, billing and operations options. MVP: deliverables, validation and handover arrangements.
- AI automation: model providers, data handling, evaluation, human oversight and usage costs. DevOps: supported hosting, deployment and backup/monitoring. IT consulting: support hours, escalation and service levels.
- Technical SEO: audit scope, diagnostics access and implementation boundaries. Digital marketing and social management: actual channels, reporting and approval workflow. Facebook/Instagram: ad account permissions, media spend separation and tracking. Reels: editing, shooting, asset rights and revisions.
- Confirm realistic delivery estimates and pricing for all services before approval. All previous hidden prices stay hidden. Verify relevant portfolio relationships; do not invent clients, outcomes, testimonials, ratings or metrics. Review default FAQs for each service; keep draft FAQs unpublished until approved.
- Set up IndexNow only after verifying canonical production domain. Verify field LCP, INP and CLS after deployment; no performance or ranking guarantees.

## Official guidance checked (2026-12-09)
- Google Search Central sitemap/lastmod: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Google documentation updates (FAQ rich result removed): https://developers.google.com/search/updates
- OpenAI crawlers: https://developers.openai.com/api/docs/bots
- Anthropic crawlers: https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler
- Perplexity crawler guide: https://docs.perplexity.ai/guides/bots
- IndexNow protocol: https://www.indexnow.org/documentation

Phase 5 keyword assignment remains pending. No keyword-map backfill performed.
