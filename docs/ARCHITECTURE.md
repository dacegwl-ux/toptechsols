# Architecture

## Overview

One Node.js process (Express) does three jobs:

1. **REST API** under `/api` (public read endpoints, the public quote endpoint, and the protected `/api/admin/*`).
2. **Server-side rendering (SSR)** of every public page with React, from published content in MariaDB.
3. **Static delivery** of the built client assets (`/assets`) and uploaded media (`/media`).

```
Browser ──HTTPS──► Nginx / Hostinger proxy ──► Express (server/src/app.js)
                                                ├─ /api/public/*, /api/health      published content (JSON)
                                                ├─ POST /api/quotes                public quote form
                                                ├─ /api/admin/*                    session + CSRF + RBAC
                                                ├─ /media/*                        uploaded images (persistent disk)
                                                ├─ /sitemap.xml /robots.txt /llms.txt   built from the database
                                                ├─ /admin, /admin/*                admin SPA shell (noindex, no-store)
                                                └─ everything else                 SSR: React → HTML  (server/src/ssr.js)
                                                          │
                                                          ▼
                                                      MariaDB (mysql2/promise pool, prepared statements)
```

`shared/` holds the code both sides must agree on: the section content model (`sections.js`), the quote Zod
schema (`quote.js`), the permission matrix (`permissions.js`), public route resolution (`routes.js`), the
`<head>`/JSON-LD builder (`seo.js`) and the theme contrast guard (`contrast.js`).

## Rendering strategy: Express SSR (and why)

The brief requires indexable HTML for every public route and allows either prerendering with a rebuild on
publish, or genuine Express SSR. **This project implements Express SSR.**

How it works:

- `client/src/entry-server.jsx` exports `render(url, data)` (`react-dom/server`). `npm run build` produces a
  browser bundle (`client/dist/client`) and an SSR bundle (`client/dist/server`).
- For each public request `server/src/ssr.js` resolves the route (`shared/routes.js`), loads the **published**
  content from MariaDB, renders the React tree to HTML, and injects: `<title>`/meta/canonical/Open Graph/JSON-LD
  (`shared/seo.js`), the theme tokens, the HTML, and the page data as an inert `<script type="application/json">`.
- The browser hydrates that HTML (`client/src/entry-client.jsx`). Later navigations are client-side and fetch
  `/api/public/*`; the same `shared/seo.js` keeps `<title>`, meta and JSON-LD in sync.
- Unknown routes and unpublished pages return a real **404** status. Trailing slashes 301 to the canonical URL.
  Admin redirects (SEO → Redirects) are applied before rendering.

Publishing and freshness:

- Published content and rendered HTML are cached **in memory** (`server/src/lib/cache.js`). Every admin
  mutation that can affect public output calls `cache.invalidate()`, so a publish is visible on the **next
  request** — there is no rebuild step and no deploy needed. (Verified by the API and e2e tests.)
- Public responses use `Cache-Control: public, max-age=0, must-revalidate` + ETag: browsers and CDNs revalidate
  cheaply and never show stale content after a publish. Build assets and media are immutable for a year.
- Saving a **draft** never touches the public cache; drafts are only readable through authenticated admin
  endpoints (`Cache-Control: no-store`).

Trade-offs (honest):

| | Express SSR (chosen) | Static prerender + rebuild on publish |
|---|---|---|
| Publish latency | Immediate | Needs a build/hook; minutes on shared hosts |
| Hosting | Needs a persistent Node process (already required for the API/admin) | Could serve HTML statically, but still needs Node for the API |
| Per-request cost | Render once per page per publish, then served from memory | None |
| Failure mode | If Node or MariaDB is down, pages are down | Static pages survive an API outage |
| Scaling | Cache and rate limiters are per-process → run **one** instance (see below) | CDN-friendly |

Because Node is required anyway (API, admin, uploads), SSR removes a whole class of "published but not
rebuilt" problems. If the site ever needs multiple instances, move the cache/rate-limit state to a shared
store (e.g. Redis) or put a CDN with short TTLs in front.

## Request pipeline for `/api/admin/*`

`no-store` → rate limit → **Origin allowlist** → JSON body (2 MB) → session lookup → (auth routes) →
`requireAuth` → **CSRF token** → per-router **RBAC** (`requirePermission`) → handler → audit log → cache invalidation.

## Content flow

```
Editor saves draft ──► pages.draft_json (never public)
Preview            ──► POST /api/admin/content/:id/preview  (authenticated, no-store, noindex)
Publish            ──► transaction: INSERT content_revisions + UPDATE pages.published_revision_id + audit
                       then cache.invalidate() → next public request renders the new revision
Rollback           ──► transaction: copy an old revision into a NEW revision, publish it, update the draft
```

## Data model (ERD)

```mermaid
erDiagram
  admin_users ||--o{ admin_sessions : has
  admin_users ||--o{ password_tokens : "invite / reset"
  admin_users ||--o{ audit_events : acts
  admin_users ||--o{ content_revisions : publishes
  admin_users ||--o{ quote_notes : writes
  admin_users ||--o{ quote_requests : "assigned to"
  admin_users ||--o{ media_assets : uploads
  pages ||--o{ content_revisions : history
  pages }o--|| content_revisions : "published_revision_id"
  pages }o--o| media_assets : "og image"
  projects ||--o{ project_tags : has
  projects ||--o{ project_sections : "case study"
  projects ||--o{ project_images : gallery
  projects }o--o| media_assets : cover
  project_images }o--|| media_assets : shows
  tools }o--o| media_assets : logo
  media_assets ||--o{ media_variants : "responsive sizes"
  quote_requests ||--o{ quote_notes : has

  admin_users { bigint id PK  string email UK  string password_hash "Argon2id"  enum role  bool active  int failed_attempts  datetime locked_until }
  admin_sessions { bigint id PK  bigint user_id FK  char token_hash UK "SHA-256"  char csrf_token  datetime last_seen_at  datetime expires_at }
  password_tokens { bigint id PK  bigint user_id FK  char token_hash UK  enum purpose  datetime expires_at  datetime used_at }
  pages { bigint id PK  string slug UK  string title  json draft_json  bool draft_dirty  bigint published_revision_id FK  string meta_title  string meta_description  bool noindex }
  content_revisions { bigint id PK  bigint page_id FK  enum kind "publish|rollback|seed"  json content_json  bigint created_by FK }
  projects { bigint id PK  string slug UK  string name  enum status  bool featured  bool noindex  string live_url  bool live_url_verified  bigint cover_media_id FK }
  services { bigint id PK  string slug UK  string title  string icon  text details_html  enum status  int sort_order }
  faqs { bigint id PK  string question  text answer_html  enum status  int sort_order }
  tools { bigint id PK  string label  string logo_key  bigint logo_media_id FK  enum status }
  navigation_items { bigint id PK  enum location  string label  string url  bool visible  int sort_order }
  social_links { bigint id PK  string platform  string url  bool verified  bool visible }
  redirects { bigint id PK  string from_path UK  string to_url  smallint status_code  bool active }
  settings { string setting_key PK  json value_json  bigint updated_by FK }
  media_assets { bigint id PK  string storage_key UK  string alt_text  int width_px  int height_px  datetime deleted_at }
  media_variants { bigint id PK  bigint asset_id FK  enum format "webp|avif"  int width_px  string storage_key UK }
  quote_requests { bigint id PK  string full_name  string email  string project_type  text project_details  enum status  bigint assigned_to FK  char idempotency_key UK  char ip_hash  datetime deleted_at }
  quote_notes { bigint id PK  bigint quote_id FK  bigint author_id FK  text body }
  audit_events { bigint id PK  bigint actor_id FK  string action  string resource_type  string resource_id  json detail_json }
```

`schema_migrations` (name, checksum, applied_at) records applied migrations. All tables are InnoDB / utf8mb4;
timestamps are stored and read in UTC.

## Key directories

| Path | Purpose |
|---|---|
| `server/src/app.js` | Express app assembly: security headers, routers, order of middleware |
| `server/src/ssr.js` | SSR, admin shell, redirects, maintenance mode, HTML cache |
| `server/src/middleware/auth.js` | Sessions, CSRF, Origin check, RBAC gate |
| `server/src/services/content.js` | Published reads, drafts, publish, rollback, preview |
| `server/src/services/media.js` | Upload validation, re-encoding, variants, usage tracking, deletion |
| `server/src/routes/admin/*` | One router per admin module |
| `server/src/cli/*` | migrate, seed, create-admin, backup, restore, retention |
| `client/src/public/*` | Public site components (sections, layout, quote form) |
| `client/src/admin/*` | Admin SPA (schema-driven forms in `components/FieldEditor.jsx`) |
