# Testing

| Suite | Tool | Location | What it covers |
|---|---|---|---|
| Component | Vitest + React Testing Library (jsdom) | `client/src/**/*.test.jsx`, `client/src/test/` | Quote form (validation, error summary, focus, kept input, idempotency key, honeypot), page sections (exact hero copy, single h1, hidden sections, comparison slider, verified-only links), FAQ keyboard behaviour, header/mobile menu, footer, schema-driven admin form, SEO head builder and JSON-LD, shared validation and permissions |
| API | Vitest + Supertest against **real MariaDB** | `server/tests/` | Auth (generic errors, Argon2id, cookie flags, lockout, idle/absolute expiry, rotation, CSRF, origin, password change), users (invites, single-use links, role changes, last super admin), **RBAC matrix for all 3 roles**, content (draft/preview/publish/rollback, sanitisation, reserved slugs, sections API, SEO meta), collections, settings (contrast guard, validation, maintenance), audit log, quotes (validation, persistence, SQL-injection strings, idempotency, dedupe, spam signals, size/type limits, rate limit, configurable options, CRM lifecycle, CSV injection, retention), media (variants, EXIF stripping, SVG/disguised/executable/oversize rejection, path traversal, replace, usage tracking, soft delete) |
| End-to-end | Playwright (Chromium; desktop 1440 px + Pixel 7) against the **production build** | `e2e/` | Raw SSR HTML (copy, section order, metadata, JSON-LD, images), navigation, CTAs, comparison slider, FAQ, quote submission persisted to MariaDB, skip link and focus, 5 viewport widths, admin login/logout/expiry, RBAC in the UI, publish → live HTML → rollback, section hiding, unsaved-changes guard, FAQ manager, media upload → project cover → live page, quote lifecycle + CSV, theme guard, maintenance mode, SEO meta + redirects, user invitation flow, admin on a phone, axe-core accessibility |

## Running

```bash
npm test                              # component + API tests
npm run build && npm run test:e2e     # end-to-end (starts its own server on port 3200)
npm run lint && npm run format:check
```

Databases: API tests use `TEST_DB_NAME` (default `sikandar_test`), e2e uses `E2E_DB_NAME` (default
`sikandar_e2e`). Both are **dropped and rebuilt** (migrations + seed) at the start of each run, and the scripts
refuse to run against a database whose name does not contain `test`/`e2e`. Uploads go to separate
`storage/test-uploads` / `storage/e2e-uploads` directories. Credentials come from `.env` (`DB_HOST`, `DB_USER`,
`DB_PASSWORD`).

`.github/workflows/ci.yml` runs lint, format check, `npm audit` (production, high), all three suites and the
build on every push and pull request, with a MariaDB 10.11 service container.

Playwright runs with `--trace off`; to debug a failure run that test again with `--trace on`.
