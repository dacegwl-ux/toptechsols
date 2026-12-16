# SEO, GEO and AEO

What is implemented, how it was verified, and what is still needed before launch. Nothing here guarantees
rankings, rich results or citations by AI systems.

## SEO — implemented

| Requirement | Implementation | Verified by |
|---|---|---|
| Indexable HTML for every public route | Express SSR of the full page (`server/src/ssr.js`) — text, headings, links and FAQ answers are in the raw HTML | `e2e/public.spec.js` fetches raw HTML for 8 routes without running JavaScript |
| Publishing refreshes HTML and sitemap | In-memory cache invalidated on every content change | API tests (`content.test.js`) + e2e publish/rollback test |
| Unique title and meta description | Per page / project / service, with a site title template and defaults (Admin → SEO) | e2e: unique `<title>` per route |
| One `<h1>` and a clean outline | Exactly one section owns the `<h1>`; others use `<h2>`/`<h3>` | e2e + component tests |
| Canonical URLs | Absolute, from the canonical base URL; trailing slashes 301 to the canonical form; omitted on noindex pages | e2e |
| Open Graph + Twitter cards | Title, description, URL, image (per page or default), `og:updated_time` | e2e (raw HTML) |
| `sitemap.xml` | Built from the database on request: only published, indexable pages, services and projects, with `lastmod` | API + e2e |
| `robots.txt` | Allows the site, disallows `/admin` and `/api/`, links the sitemap; whole site blocked in maintenance or site-wide noindex | API + e2e |
| Drafts / admin / private data out of search | Drafts return 404; admin shell, admin API and previews send `noindex` and `no-store`; no public quote endpoint | e2e + API |
| noindex controls | Per page, per project, and site-wide | API tests |
| Redirects manager | 301/302 with loop and system-path protection | API + e2e |
| Images | AVIF + WebP `srcset`, width/height attributes, lazy loading except the hero (LCP: eager + `fetchpriority=high`), alt text fields everywhere | e2e (raw HTML + `currentSrc`) |
| Fonts | Self-hosted variable Manrope + Inter, `font-display: swap`, split by script subset (the browser downloads only the Latin files for this English site) | e2e (computed font family) |
| Internal links | Header, footer, service ↔ detail pages, breadcrumbs, project cards, CTAs | e2e navigation |
| Performance basics | Code splitting (admin bundle and form validation load separately), immutable caching of hashed assets, gzip, no third-party scripts unless analytics is enabled *and* consented | build output |

## GEO (generative engines) — implemented

- Meaningful text is in the initial HTML and readable without clicks: FAQ answers are present (just visually
  collapsed), service definitions are plain sentences.
- Consistent identity: one `Person` entity (`@id …/#person`) referenced by `WebSite`, `CreativeWork` and
  `Service`; `sameAs` is added **only** from social links an admin has marked verified.
- Authorship is transparent (`creator` / `provider` → the person); `dateModified` on projects.
- `/llms.txt` (informal convention) lists published pages, services and FAQ answers from visible content.
- Nothing fabricated: no metrics, testimonials, awards, prices or live links unless supplied and verified.

## AEO (answer engines) — implemented

- FAQ: question headings with direct, short answers about pricing, timeline, revisions and maintenance.
- `FAQPage` JSON-LD is emitted **only on pages where the FAQ is visible**, built from the same published FAQ
  records as the visible text.
- Clear service definitions on `/services` and `/services/:slug`; numbered process steps.

## Structured data emitted

| Page | Types |
|---|---|
| `/` | `WebSite`, `Person`, `FAQPage` |
| `/about` | `Person`, `BreadcrumbList` |
| `/services/:slug` | `Service`, `BreadcrumbList` |
| `/portfolio/:slug` | `CreativeWork`, `BreadcrumbList` |
| other pages | `BreadcrumbList` (+ `FAQPage` if an FAQ section is added) |

Deliberately **not** emitted: `ProfessionalService` / `LocalBusiness` (no verified business details or address),
`aggregateRating`, `Review`, awards. Add `ProfessionalService` only once business details are confirmed.
JSON-LD is escaped against `</script>` injection (tested).

## Not done / needs you

- [ ] Set the real **canonical base URL** (Admin → SEO) — until then URLs use `APP_BASE_URL`.
- [ ] Real project screenshots and case studies; then switch off **noindex** on each project (they are excluded
      from the sitemap until then). See [CONTENT_TODO.md](../CONTENT_TODO.md).
- [ ] A default **social sharing image** (1200×630).
- [ ] Verified social profiles (enables `sameAs`).
- [ ] Finish the privacy notice and remove its noindex.
- [ ] Validate pages in Google's Rich Results Test and the Schema.org validator **on the live domain**.
- [ ] Submit the sitemap in Google Search Console and Bing Webmaster Tools.
- [ ] **Measure** Core Web Vitals on real devices (PageSpeed Insights / Search Console field data). No scores
      are claimed here: Lighthouse was not run and no field data exists before launch.
