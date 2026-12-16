# TopTechSolutions — CMS synchronization and blog calendar

## Deploy this update to the existing website
1. Back up the live MariaDB database, production uploads, environment configuration and current source. Keep the existing database credentials, upload path and secrets. Do not reset or reseed the database.
2. Replace the application source with this archive (retain the production `.env` and uploads). Use a compatible Node.js 22 LTS release (22.22 or later for the installed React Router version).
3. Run `npm ci`, `npm run build`, and `npm start`. The production entry point applies pending SQL migrations and content upgrades automatically. For a manual migration, run `npm run cms:upgrade` with the same production environment configuration before restarting.
4. Confirm `startup_complete` in server logs; if `startup_failed` appears, inspect the error and resolve it before accepting traffic. Purge any external CDN/Hostinger cache that overrides application cache headers.
5. Sign into Admin and verify the article calendar, Packages visibility, navigation, homepage sections and forms. Do not execute the destructive test suite against production: its test database setup resets the configured test database.

## Article publishing
The one-time upgrade retains the oldest previously published article as the first live post, preserving its existing publication date where possible. The second post becomes public two days after the upgrade, the third four days afterward, and so on. Times are stored in the database and the calendar shows Pakistan time (UTC+05:00). The public list and direct URL use the same publication cutoff. No cron process or open browser is required: a fresh request on or after the due time makes the article available. Existing drafts without a published revision are not automatically approved or published. The one-time schedule is not reset on restart.

Admin → Articles offers Published, Scheduled and Draft filters, individual publication dates, Schedule, Publish now and Unpublish actions. The bulk scheduling tool chooses which article remains visible first and lets the administrator choose the interval. Bulk scheduling operates on articles that have published revisions, including already scheduled articles. To schedule a new draft, save its content, assign a category under its SEO settings, then choose Schedule. Scheduling a currently public article to a future date intentionally hides it until the new release time. Publish now immediately releases the saved draft. Unpublish cancels a queued release while preserving its revision history. Page edits are drafts until explicitly published or scheduled.

## Hide Packages and other pages
Admin → Pages & Sections → Packages → Unpublish. This hides the public page, its registered internal navigation links, linked homepage previews and sitemap entry. Direct URLs return 404. Publishing again makes the page available; a separately disabled navigation link remains disabled. If you only hide the navigation item in Admin → Navigation, the page can still be accessed directly. If you hide only a homepage section, save and publish the homepage; that changes the homepage, not the page itself. The same publication checks apply to other managed destinations. Existing disabled pages and links are not intentionally re-enabled.

## CMS ownership
Public navigation uses published destinations plus the configured labels, order and visibility. Home section order/visibility, page headings and content, section links, images, process stages, technology stages, solution detail pages, portfolio, services, articles, packages, theme, branding, contact details and lead-form settings are controlled through the existing CMS. Five formerly virtual page views and eight solution detail pages are materialized in the database during the upgrade. Use Pages & Sections to edit them. Preserve saved drafts by publishing only intended changes.

The public application refreshes site and route data on navigation, focus, visibility changes and approximately every 15 seconds while a tab is visible. Public HTML/API responses bypass the in-process content cache. Published edits and immediate settings changes appear on the next request; existing open tabs refresh under normal network conditions. This is polling, not WebSocket push. Dropdown group placement, the layout components, decorative SVG artwork and functional code remain in the source; the admin controls content and publication, not arbitrary executable code or every CSS property. WhatsApp needs a configured business number in Contact settings.

## Verification
- `node --test scripts/cms-checks.test.mjs` — five pure checks passed.
- Syntax scan: 138 JS/JSX/MJS/CJS files, 471 relative imports, zero detected issues. CSS parsed successfully.
- New server integration tests: `server/tests/cms-sync.test.js` (requires installed npm dependencies and isolated test MariaDB database). Existing test setup resets the test database; never point it at production.
- Full production compilation, browser tests and database migration/integration tests were not run in the authoring environment because the required dependencies were not cached and npm registry access was unavailable; no MariaDB server was available. Test on a staging copy before replacing the live application. This archive has not been deployed to the live site.
