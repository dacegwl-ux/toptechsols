# API contract

Machine-readable version: [openapi.yaml](openapi.yaml). Base path `/api`. JSON only (except uploads and the CSV export).

## Conventions

- Every response is `{ "data": …, "error": null | { "code", "message", "details"? }, "meta": null | { page, pageSize, total, totalPages } }`.
- Status codes: `200` OK · `201` created · `400` malformed request · `401` not signed in · `403` not allowed /
  bad CSRF token / cross-site origin · `404` not found · `409` conflict · `413` too large · `422` validation
  failed (`error.details.fields` maps field → message) · `429` rate limited or account locked · `500`/`503`
  generic, no internals.
- Lists that can grow use `?page=&pageSize=` and return `meta`. Sort parameters are allow-listed keys.
- **Authentication**: session cookie `sid` (HttpOnly, Secure, SameSite=Strict, path `/api/admin`).
- **CSRF**: every non-GET `/api/admin` request must send `X-CSRF-Token` (returned by `login`, `me`, `refresh`)
  and, when an `Origin` header is present, it must be this site (or listed in `CORS_ORIGINS`).
- All `/api/admin` responses carry `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`.

## Public

| Method | Path | Description |
|---|---|---|
| GET | `/api/health` | `{ status, db, time }` — no sensitive data |
| GET | `/api/public/site` | Brand, theme, navigation, verified social/contact, published services/tools/FAQs/projects, quote-form options |
| GET | `/api/public/pages/:slug` | Published page (visible sections, media resolved). `home` is the homepage. 404 for drafts |
| GET | `/api/public/projects` | Published project cards |
| GET | `/api/public/projects/:slug` | Published project with case-study sections and gallery |
| GET | `/api/public/services/:slug` | Published service |
| POST | `/api/quotes` | Create a quote request. Body: `fullName*`, `email*`, `phone`, `projectType*`, `budgetRange`, `expectedLaunch`, `projectDetails*` (+ `website` honeypot, `elapsedMs`, `sourcePath`). Optional `Idempotency-Key` header. `201 { received: true }`; `200 { duplicate: true }` for a repeat. Rate limited. **There is no public read endpoint.** |

Also served (not JSON): `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/media/*`.

## Auth — `/api/admin/auth`

| Method | Path | Description |
|---|---|---|
| POST | `/login` | `{ email, password }` → `{ user, csrfToken, permissions, session }`; generic 401 on failure; 429 when locked |
| GET | `/me` | Current session info |
| POST | `/refresh` | Rotates the session token and CSRF token |
| POST | `/logout` | Destroys the session |
| POST | `/change-password` | `{ currentPassword, newPassword }`; signs out other sessions |
| GET | `/token/:token` | Validates an invitation / reset link |
| POST | `/set-password` | `{ token, password }` — single use |

## Admin — `/api/admin` (permission in brackets, see [PERMISSIONS.md](PERMISSIONS.md))

| Resource | Endpoints |
|---|---|
| Dashboard | `GET /dashboard` [dashboard:read] — live counts; quotes by status/day, recent requests, content status |
| Pages | `GET /pages`, `POST /pages`, `GET /pages/:id`, `PUT /pages/:id` (save draft), `PATCH /pages/:id/meta` [seo:write], `POST /pages/:id/unpublish`, `DELETE /pages/:id`, `GET /pages/:id/revisions`, `GET /pages/:id/revisions/:revisionId` |
| Sections | `GET /sections` (type catalogue); on a page draft: `GET/POST /pages/:id/sections`, `PATCH/DELETE /pages/:id/sections/:sectionId`, `POST /pages/:id/sections/reorder` |
| Publishing | `POST /content/:id/preview` (optional unsaved `{ title, content }`), `POST /content/:id/publish` `{ note? }`, `POST /content/:id/rollback` `{ revisionId, target: "published" \| "draft" }` [content:publish] |
| Projects | `GET/POST /projects`, `GET/PUT/DELETE /projects/:id`, `POST /projects/reorder` |
| Services, FAQs, Tools | `GET/POST /services` · `/faqs` · `/tools`, `GET/PUT/DELETE /…/:id`, `POST /…/reorder` |
| Navigation, Social links, Redirects | `GET/POST /navigation` · `/social-links` · `/redirects`, `GET/PUT/DELETE /…/:id`, `POST /navigation/reorder`, `POST /social-links/reorder` |
| Media | `GET /media?q=&page=&deleted=only`, `GET /media/:id` (with usage), `POST /media` (multipart `file`, `altText`, `title`), `PATCH /media/:id`, `POST /media/:id/replace`, `POST /media/:id/restore`, `DELETE /media/:id` |
| Quotes | `GET /quotes?q=&status=&assigned=&deleted=&from=&to=&sort=&dir=&page=`, `GET /quotes/export.csv` [quotes:export], `GET /quotes/assignees`, `GET /quotes/:id`, `PATCH /quotes/:id` `{ status?, assignedTo? }`, `POST /quotes/:id/notes`, `DELETE /quotes/:id` (`?permanent=1` super admin), `POST /quotes/:id/restore`, `POST /quotes/retention/run` [quotes:purge] |
| Users | `GET/POST /users`, `PATCH/DELETE /users/:id`, `POST /users/:id/reset-password` [users:manage] |
| Settings | `GET /settings` (only the groups the role may edit), `PUT /settings/:key` |
| SEO | `GET /seo/overview` |
| Audit | `GET /audit?resourceType=&action=&actorId=&page=` [audit:read] |

Compared with the kit's proposed contract: everything listed there exists. Additions: `services/:slug`,
`social-links`, `redirects`, `seo/overview`, password-token endpoints, section-level endpoints, media
`replace`/`restore`, quote `notes`/`restore`/`retention`.
