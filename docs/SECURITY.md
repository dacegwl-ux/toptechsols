# Security

## Controls implemented (and where)

| Area | Control | Code |
|---|---|---|
| Transport | HTTPS expected in production; HSTS and `upgrade-insecure-requests` when cookies are Secure | `server/src/app.js` |
| Headers | Helmet: CSP (`default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`; no `X-Powered-By` | `app.js` |
| Passwords | **Argon2id** (19 MiB, t=2); minimum 12 characters; never logged or returned | `lib/security.js` |
| Sessions | Random 256-bit token in an **HttpOnly, Secure, SameSite=Strict** cookie scoped to `/api/admin`; only its SHA-256 is stored; 30 min idle + 8 h absolute timeout; new session at login; rotation via `/auth/refresh`; revoked on role change, deactivation, password change/reset | `middleware/auth.js`, `routes/admin/auth.js` |
| CSRF | Synchroniser token bound to the session, required in `X-CSRF-Token` on every admin mutation, compared in constant time; plus Origin allowlist; plus SameSite=Strict | `middleware/auth.js` |
| Brute force | Per-IP login rate limit; per-account lockout after 5 failures (15 min); identical response and timing for unknown users | `routes/admin/auth.js`, `middleware/rateLimit.js` |
| Authorisation | RBAC on every admin endpoint from one shared matrix; UI hides what the API would refuse | `shared/permissions.js` |
| First admin | One-time CLI from environment variables; **no default credentials** anywhere | `cli/create-admin.js` |
| Invitations / resets | Single-use, hashed, expiring links (72 h / 2 h); token removed from the address bar on arrival | `routes/admin/users.js` |
| SQL | Only prepared statements (`mysql2` `execute`); identifiers and sort orders come from allowlists, never from input | `db.js`, routers |
| Input | Zod validation on every body; unknown keys dropped; lengths capped; control characters stripped | `lib/fields.js`, `shared/sections.js` |
| Stored HTML | Rich text sanitised to a small tag allowlist; links limited to http(s)/mailto/tel/same-site; no scripts, styles, iframes, event handlers | `lib/sanitize.js` |
| URLs | CMS links validated (`javascript:`, `data:`, protocol-relative rejected); external links get `rel="noopener noreferrer"` | `shared/sections.js` |
| Uploads | Admin only; multipart in memory; **type detected from file signature**; JPEG/PNG/WebP/AVIF only (SVG rejected); size and pixel limits; **re-encoded** (drops EXIF/GPS and embedded payloads); server-generated file names; path confined to `UPLOAD_DIR`; served with `nosniff` + restrictive CSP | `services/media.js` |
| Quote form | Rate limit, honeypot, minimum fill time, idempotency key, duplicate detection, 32 kB body cap, JSON only; no public read endpoint; IP stored only as a salted hash | `routes/quotes.js` |
| Privacy | Admin responses `no-store` + `noindex`; preview never public; quotes excluded from audit detail; notification emails carry no enquiry content; retention job | various |
| Errors | Central handler returns generic messages; stack traces only in server logs | `middleware/error.js` |
| Audit | Actor, action, target, timestamp, redacted/truncated diff for every admin change and auth event | `lib/audit.js` |
| CSV export | Formula-injection neutralised (`=`, `+`, `-`, `@`, tab, CR prefixed with `'`) | `lib/csv.js` |
| Secrets | Only in environment variables; validated at start without printing values; `.env` git-ignored | `config.js` |
| Dependencies | `npm audit --omit=dev` reported 0 advisories on 15 Nov 2026; CI fails on high severity | `.github/workflows/ci.yml` |

Each row above is covered by automated tests (`server/tests/*.test.js`, `e2e/admin.spec.js`) except HTTPS/HSTS
behaviour behind a real proxy and SMTP delivery, which need the production environment.

## Operational duties (yours)

- Serve the site over **HTTPS only**; keep `COOKIE_SECURE` unset (secure) in production.
- Use a **least-privilege database user** for the running app; keep port 3306 closed to the internet.
- Keep `.env` at mode 600, owned by the service user; rotate `DB_PASSWORD`/SMTP credentials if exposed.
  Changing `IP_HASH_SALT` only affects correlation of future abuse checks.
- Apply OS and dependency updates (`npm outdated`, `npm audit`); rerun the test suite after upgrading.
- Back up and test restores ([BACKUP_RESTORE.md](BACKUP_RESTORE.md)).
- Review the audit log and remove admin accounts that are no longer needed.
- Decide and document retention (Settings → Data retention) and finish the privacy notice.

## Known limitations (not implemented)

- **Two-factor authentication (TOTP)** for admins — recommended by the brief as optional; not built.
- **CAPTCHA** on the quote form — optional in the brief; the form relies on rate limiting, honeypot, timing and
  idempotency. Add a CAPTCHA if spam becomes a problem.
- Rate limiting and caching are **per process** (single instance). A multi-instance deployment needs a shared store.
- Uploads are stored on local persistent disk; **S3-compatible storage is not implemented**.
- `style-src` allows `'unsafe-inline'` (React inline styles and the injected theme tokens). Scripts are strictly `'self'`.
- No malware scanning of uploads (images are fully re-encoded, which removes non-image payloads).
- No penetration test or third-party security review has been performed.
