# v99 site audit: speed, security, SEO/GEO/AEO, admin sync

PageSpeed Insights could not be opened from the build environment (the live host and
pagespeed.web.dev were blocked, and the PSI API quota was exhausted), so the same engine
(Lighthouse 13) was run locally against a production build. Scores on the live server
will differ a little because of Hostinger's network and caching.

## Lighthouse (performance / accessibility / best practices / SEO)

| Page | Mobile before | Mobile after | Desktop after |
|---|---|---|---|
| Home | 67 / 90 / 100 / 100 | 85 / 97 / 100 / 100 | 97 / 93→fixed / 100 / 100 |
| Services | n/a | 82 / 100 / 100 / 100 | 99 / 96→fixed / 100 / 100 |
| Solutions | n/a | 78 / 100 / 100 / 100 | 99 / 96→fixed / 100 / 100 |
| Contact | n/a | 87 / 100 / 100 / 100 | 100 / 96→fixed / 100 / 100 |
| Blog article | n/a | 85 / 100 / 100 / 100 | 100 / 96→fixed / 100 / 100 |

Home mobile: LCP 5.8 s → 3.3 s, TBT 300 ms → 170 ms, page weight 5 MB → about 2 MB.
The desktop accessibility items (navbar arrow tap size, pager labels, two low-contrast
labels) were fixed after these runs.

## Speed changes
- Card photos: 400 px copies (WebP) for phones and small cards; only the first photo of
  each card loads until the visitor interacts.
- Hero: the heading no longer fades in from invisible (this was delaying LCP); the
  animation engine and its frames load after the page has finished loading.
- Logos converted to WebP with fixed dimensions (no layout shift).
- CSS: about 75 KB of unused rules removed (382 KB → 307 KB, gzip 72 → 59 KB).
- Animation code split out of the main bundle (589 KB → 506 KB).
- Root static files cached for 7 days.

## Security
Reviewed: SQL (placeholders and allow-lists everywhere), rich-text sanitising, SSR data
escaping, CSP / HSTS / frame / referrer headers, sessions (HttpOnly, SameSite=strict,
CSRF token, Origin check, new session on login), Argon2id passwords, login rate limit and
account lockout, uploads (magic-byte check, no SVG, re-encoded, size and pixel limits),
CSV exports (formula-injection safe), user roles (only super admins manage users),
error messages (no stack traces to visitors). `npm audit`: 0 vulnerabilities.

Fixed:
- **Open redirect**: `https://site//evil.com/` was redirected to `//evil.com` (another
  site). Repeated slashes and backslashes are now collapsed. Regression test added.
- **Website checker (SSRF)**: blocks a few more private IPv6 ranges (NAT64, 6to4,
  Teredo, IPv4-compatible).

## SEO / GEO / AEO
- Every page now has a share image (`og-default.jpg`, 1200×630) until one is set in
  Admin → SEO.
- Meta descriptions are capped at 160 characters on a word boundary (13 services had
  300+ characters, which Google cuts mid-sentence).
- Blog posts and guides now publish `BlogPosting` structured data.
- Already in place: Organization, WebSite, Service (+ offers), FAQPage, BreadcrumbList,
  llms.txt, sitemap, canonical URLs, one H1 per page, alt text on every image, and
  robots.txt allowing AI search bots (OAI-SearchBot, Claude-SearchBot, PerplexityBot)
  while blocking training crawlers (GPTBot, ClaudeBot).

Content to improve in the admin (not changed, to avoid inventing claims):
- Meta descriptions shorter than 70 characters: Portfolio, Solutions, Custom solutions,
  Challenges, E-commerce development, Digital marketing services.
- Meta titles longer than 65 characters: Industries, Free website audit, Free consultation.
- The Terms page has never been published (it is not linked anywhere, so no broken link).

## Admin panel
- Quote and consultation forms list your published **Services** as checkboxes. The old
  "Project types" and "Consultation topics" lists are now labelled as legacy fallbacks.
- The service image field now explains that it appears on the service page, while cards
  use the built-in three-photo sets.

## Cleanup
- Unused component removed; old phase notes moved to `docs/history/`.
