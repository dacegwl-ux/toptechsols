# Phase 3 — Admin card management, draft generation and keyword planning

Baseline: TopTechSolutions-Phase-2-Complete.zip. Existing React/Vite/Tailwind/Express/MariaDB stack and CMS remain. No database reset, reseed, content rewrite or price approval.

## Admin workflow
- Admin > Services: use the existing add/edit/delete, move-up/down and status controls. All Phase 2 image, price, keyword, FAQ and relationship fields remain. The new Show card in Solutions and homepage toggle controls inclusion in the Solutions grid/dropdown without disabling the service URL. Existing records with a NULL flag use the prior eight canonical catalogue slugs; the service collection order controls the cards. New records default to selected in the UI. Service drafts never appear publicly. A published record not selected for Solutions remains in the Services catalogue.
- Enter a title, then click Generate from title (free). The result is an unsaved suggestion, with slug, summary, meta title up to 60 chars, description up to 155, keyword suggestions, alt description and four draft FAQs. Generic templates need editorial adaptation; there are no claims of measured results or rates.
- Existing non-empty fields (including slug and FAQ list) are preserved unless the explicit replacement checkbox is selected. Inspect every suggestion, accept the review checkbox, and apply to the editor. This does not write the database. Save through the existing form. Saving generated changes to a published service requires an additional confirmation; new service status defaults to draft. FAQ suggestions always have draft status.
- For actual uploads the generator copies the existing media-library alt description if available; otherwise it leaves the suggestion blank. No image pixels are sent to an external provider, and the generator cannot inspect them. Verify or correct alt text whenever selecting or replacing an image. Built-in artwork descriptions are illustrative; public fallback art has its own descriptive alt. Existing alt values are protected by default.
- Admin > SEO > Keyword manager: filter by title, URL or keyword, edit focus keywords for service, CMS page and portfolio records (including scheduled/draft and legacy records). Warns on matching normalized text (case, punctuation and whitespace); does not infer semantic equivalence or enforce unique keywords. Review legacy/nonindexable entries separately. Service editor also warns against matching service keywords. This is internal planning data, not public meta keywords. The keyword manager checks expected old value before writing and uses existing authentication/CSRF and audit facilities.
- Other existing CMS-managed cards and sections continue using their existing editors. This phase does not turn all decorative elements into individual database records.

## Optional AI (off by default)
Free templates do not require a third-party account. To enable the optional paid text generation, configure the real server .env (never commit the key):

```
CONTENT_AI_ENABLED=true
CONTENT_AI_MODEL=gpt-5.4-mini
OPENAI_API_KEY=your-real-server-key
```

Restart the server. The paid button appears only when enabled and configured. It calls the fixed OpenAI Chat Completions endpoint from Express, sending the title only as user data. The response is constrained to selected plain-text fields and four draft FAQs, with a 1600 completion-token limit and 25-second timeout. The generation route requires content permissions and limits requests to five per minute per IP per server process. No calls occur on normal website visits or template generation. Provider failures are reported without saving content. A provider error can still incur usage charges. Use provider project spend controls and verify model access; no hard monthly billing cap is implemented in the application.

OpenAI standard GPT-5.4 mini prices checked 2026-12-09: USD $0.75 / million input tokens and $4.50 / million output tokens. Example 500 input and 1000 output tokens costs $0.004875 (~$0.49 per 100 requests). Actual billing varies with tokens, model and pricing. https://developers.openai.com/api/docs/models/gpt-5.4-mini ; https://developers.openai.com/api/docs/pricing

## Database and deployment
Back up MariaDB, persistent uploads and .env. Use staging and Node >=22.22.0 (dependency requirement). Install dependencies, build, check migrations and run them:

```
npm ci
npm run build
npm run migrate:status
npm run migrate
npm run cms:upgrade
npm start
```

New migrations 013 and 014 only add fields with safe defaults. Existing migrations and one-time upgrade ledger are unchanged; there is no new content backfill. MariaDB DDL is not transactional; the new ADD COLUMN IF NOT EXISTS clauses support retry after partial application. Do not reset or reseed. No API key is included.

## Tests
`node --test scripts/*.test.mjs`: 33/33 passed (7 new Phase 3 tests). Static JavaScript/JSX parser: 144 files, 0 syntax errors; 516 relative static imports/exports, 0 missing. The parser is used for inspection only; source remains JS/JSX. Offline npm ci failed because zod package tarball is unavailable, and installed Node is 22.16.0 vs dependency requirement 22.22.0. No production build, browser test, MariaDB migration or real AI call was executed. No live deployment.

## Manual staging acceptance
1. Sign in as editor and super admin; verify leads manager cannot access draft-tools endpoints; unauthenticated or missing-CSRF mutation must fail. Confirm server keys absent from browser/network payloads.
2. Create service draft, enter title, generate template. Confirm no new record until Save, suggestions appear and all four FAQ statuses are draft. Cancel without saving, verify data unchanged.
3. Edit existing service with a typed summary, alt, slug and FAQ. Generate and apply with replacement off; verify these remain byte-for-byte unchanged. Repeat with explicit replacement approval, then cancel. For a published record, cancel the final publish confirmation and verify website unchanged.
4. Upload an image with a real description, generate and verify the existing description. Upload without description; verify generator doesn't guess. Inspect actual image and edit alt before publication.
5. Add/publish a new service with show-in-solutions checked; confirm it appears in homepage/Solutions/dropdown and Services catalogue. Move up/down; verify public order. Toggle off; verify canonical URL still works and only Solutions inclusion is removed. Unpublish; verify no card/menu/direct public page. Re-enable only if approved. Delete a disposable test service.
6. In SEO > Keyword manager assign matching focus keywords to a test page and service; confirm warning and save. Change one; confirm warning clears after reload. Verify a draft keyword stays private, and editing does not change published content. Simulate simultaneous keyword-manager edits and verify conflict on stale value.
7. With AI disabled verify free generator works and paid route rejects request. Enable only with your explicit approval; test one paid call, invalid credentials, provider failure and repeated requests. Verify all responses remain drafts and no secrets are exposed.
8. Verify price remains Custom quote unless approved, scheduled articles preserve dates, Packages remains hidden if unpublished, and Phase 1 redirects/canonicals still work: `node scripts/verify-phase1.mjs https://your-staging-domain`.

## Deferred
Phase 4 structured data, OG fixes, crawlers and IndexNow; Phase 5 actual keyword map. Prices and company facts require approval. Existing simple service editor saves published records directly after confirmation rather than creating immutable service revisions; the page revision workflow is unchanged.
