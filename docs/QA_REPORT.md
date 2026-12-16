# QA report

Date: 15 November 2026 · Environment: Linux container, Node.js 22.23.4, MariaDB 10.11.14, Chromium via
Playwright 1.63. Everything below was **actually run**; nothing is reported as passing that was not run.

## Results

| Check | Result |
|---|---|
| Component tests (Vitest + RTL) | **24 / 24 passed** (4 files; run 3× in a row to confirm stability) |
| API tests (Vitest + Supertest, real MariaDB) | **83 / 83 passed** (6 files: auth 14, RBAC 22, content 14, quotes 13, media 7, public 13) |
| End-to-end (Playwright, production build) | **77 passed, 6 skipped by design, 0 failed** — 50 public tests (desktop + Pixel 7), 13 admin, 20 accessibility. The 6 skips are the keyboard and 5-width viewport tests, which run in the desktop project only. |
| Accessibility (axe-core WCAG 2.0/2.1 A + AA) | **0 violations** on 9 public routes × 2 widths, an interactive homepage state, sign-in and 12 admin screens |
| ESLint / Prettier | Clean |
| `npm audit --omit=dev` | 0 vulnerabilities (after upgrading nodemailer, file-type, zod and others) |
| Production build | Succeeds. Gzipped JS: public entry 58 KB + React 83 KB; form validation (24 KB) and admin (36 KB) load separately; CSS 11 KB |
| Migrations + seed on an empty database | Pass (done at the start of every API and e2e run) |
| Backup → restore test | `npm run backup`, then restore into a scratch database: 13 tables with identical row counts, `CHECKSUM TABLE` identical for `pages` and `content_revisions`, 22/22 media files restored |
| Least-privilege database user | Server run with a user that has only SELECT/INSERT/UPDATE/DELETE: health, SSR pages, sitemap, admin login and a quote submission all worked with no errors |
| Development mode | `npm run dev` served SSR HTML through Vite middleware (200, hero copy present), `/admin` and the client entry |
| Visual comparison with `approved_homepage.png` | Done by eye on screenshots at 1440, 1024, 768 and 375 px (see differences below) |

### Responsive and keyboard checks (automated)

No horizontal overflow at **320, 375, 768, 1024, 1440 px** on `/`, `/services`, `/portfolio`, `/contact` and a
project page; navigation reachable at each width; quote form single-column below 640 px; submit button ≥ 43 px
tall; admin screens at 375 px. Keyboard: skip link first, visible 3 px focus outline, FAQ arrows/Home/End/
Enter/Space, comparison slider arrows/Home, mobile menu Escape, keyboard-only admin sign-in.

### Functional flows verified end-to-end

Quote form → row in MariaDB → leads manager sees it → status, assignment, internal note → CSV export with
formula neutralised → soft delete → visible under "Deleted". Editor edits the About page → draft not public →
preview (authenticated only) → publish → **server-rendered HTML changes on the next request** → roll back →
original HTML restored → three audit entries. Hide/show a homepage section with publish. FAQ create/delete
reflected in HTML and FAQPage JSON-LD. Image upload (SVG rejected) → alt text → used as project cover → live
page has AVIF/WebP `srcset` → in-use image can only be soft-deleted. Theme guard blocks unreadable colours.
Maintenance mode returns 503 and recovers. SEO title reaches the live `<title>`; redirect returns 301.
User invitation → single-use link → password set → sign-in with the correct role.

## Bugs found by the tests and fixed

1. Rich-text sanitiser turned an unsafe link into mismatched markup (`<a …>ok</span>`) — fixed; unsafe links become plain `<a>` text.
2. CSP blocked a font that Vite had inlined as a `data:` URI — inlining disabled.
3. mysql2 returned JSON columns as objects, breaking draft comparison — JSON columns are now read as text.
4. A regex with a literal line-separator character broke `ssr.js` at start-up — replaced with escapes.
5. Process steps rendered as "1 . Discuss" in the server HTML — fixed.
6. Settings screen overflowed horizontally at 375 px (812 px wide) — fixed grid sizing.
7. `npm run restore` resolved relative paths from the wrong directory — fixed.
8. Logo link's accessible name did not match its visible text (axe `label-content-name-mismatch`) — fixed.
9. After lazy-loading form validation, focus on the error summary could race the render — focus now moves in an effect, and validation is preloaded when the browser is idle.

## Differences from the approved mock-up (intentional)

| Mock-up | Built site | Why |
|---|---|---|
| Photo of a man in the hero and About | Supplied **illustration** in the hero; initials "SI" in About | No verified portrait supplied; the kit's sample portrait is AI-generated and must not be presented as him. Upload a real portrait in the admin (hero has a "Portrait" style). |
| Project cards with screenshots | Same cards with a "Preview image coming soon" placeholder | No genuine screenshots supplied. |
| "Restaurant Website (MERN)" etc. | "Restaurant Website" | Stack unconfirmed; MongoDB replaced by MariaDB per the brief. |
| External-link icons on project cards | Arrow to the case-study page | No verified live URLs; the icon appears automatically once a URL is marked verified. |
| MongoDB in "Tools I Use" | MariaDB | Required by the brief. |
| "Quick Response — We usually reply within 24 hours" | "Direct Communication" | Unverified promise; editable once confirmed. |
| Social icons in the footer | Not shown; "Send a quote request" link instead | No verified URLs. |

Layout, section order, colours, typography, rounded cards and gradients follow the reference.

## Not tested / known gaps

- **Hostinger deployment** was not performed and the purchased plan is unknown. The guide covers a VPS (fully
  specified) and the managed Node.js option (with a verification checklist).
- **HTTPS behaviour** (Secure cookie, HSTS, `upgrade-insecure-requests`) behind a real proxy — tests run over plain
  http with `COOKIE_SECURE=false`.
- **Email delivery** (SMTP notifications, invitation emails) — no SMTP server available; only the "not configured"
  path is tested (links shown once in the UI).
- **Browsers**: only Chromium (desktop and Pixel 7 emulation). Firefox, Safari/WebKit and real phones not tested.
- **Performance**: no Lighthouse or Core Web Vitals measurement; no scores are claimed.
- **Manual accessibility**: no screen-reader or zoom testing yet (checklist in ACCESSIBILITY.md).
- **Analytics consent banner**: implemented but not exercised (no analytics ID configured).
- **Admin session auto-refresh timer** in the browser is not exercised end-to-end (token rotation itself is API-tested).
- Load / concurrency testing was not done.

## Not implemented (optional items in the brief)

TOTP two-factor authentication; CAPTCHA; S3-compatible media storage (uploads use persistent local disk);
multi-instance scaling (cache and rate limits are per process); quote attachments. The rich-text editor uses the
browser's `contenteditable`/`execCommand` (deprecated but supported by current browsers; output is sanitised
server-side).

## Before launch

Resolve [CONTENT_TODO.md](../CONTENT_TODO.md) and the go-live checklist in
[DEPLOYMENT_HOSTINGER.md](DEPLOYMENT_HOSTINGER.md).
