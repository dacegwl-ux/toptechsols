# Content and facts to confirm before publishing

Nothing below was invented. Each item is either **empty and hidden** on the public site, or published only in
the neutral wording of the approved reference. Everything is editable in the admin area (`/admin`).

## Team (added with the TopTechSolutions rebrand)

| Item | Current state | Where to fix it |
|---|---|---|
| **Photos** of Sikandar Iqbal and Muhammad Jamshaid | Initials shown ("SI", "MJ") | Admin → Team → edit each person → Photo (+ photo description) |
| **Muhammad Jamshaid's role** and short bios for both | Role empty (hidden), no bios | Admin → Team |
| Singular wording ("How I Work", "My Services", "I build websites…") | Kept as approved; the hero paragraph is the exact approved copy | Admin → Pages → Home (edit headings to "we/our" if you prefer) |

## Must be supplied before launch

| # | Item | Current state on the site | Where to fix it |
|---|---|---|---|
| 1 | **Verified portrait** of Sikandar Iqbal | Not used. The hero shows the supplied *conceptual illustration*; the About block shows an "SI" initials placeholder. The AI-generated sample portrait from the kit was deliberately **not imported**. | Media library → upload; Pages → Home → Hero (image, style "Portrait") and About (portrait) |
| 2 | **Domain / canonical base URL** | Falls back to `APP_BASE_URL` from the server environment | Admin → SEO → Site-wide defaults |
| 3 | **Hostinger plan** and Node.js support | Not verifiable from here — see `docs/DEPLOYMENT_HOSTINGER.md` | Hosting account |
| 4 | **Email, phone, WhatsApp, location** | Empty → nothing is shown; footer shows a "Send a quote request" link instead | Settings → Contact |
| 5 | **Social profile URLs** (LinkedIn, GitHub, YouTube, WhatsApp) | Four empty, unverified entries → no icons are shown | Navigation & footer → Social links (add URL **and** tick "verified") |
| 6 | **Project screenshots, descriptions, technology tags, live URLs** for Bellavista Restaurant, UzEngu – English Learning, IQRA Signature Salon | Cards show the approved names and categories with a "Preview image coming soon" placeholder. Detail pages say a case study is being prepared, are `noindex` and are left out of the sitemap. No live links. The "(MERN)" labels from the mock-up were dropped because the stack is unconfirmed (and MongoDB was replaced by MariaDB per the brief). | Portfolio → each project (cover image, summary, case-study sections, tags; live URL + "verified"; then switch off noindex) |
| 7 | **Factual About Me biography** | The short approved intro is published. A hidden, clearly labelled placeholder section "My background" exists in the About page draft. | Pages → About → section `background` |
| 8 | **Actual service scope** | The four approved card texts are published. The longer "full details" paragraphs are neutral definitions derived from the approved copy — confirm or rewrite. | Services |
| 9 | **FAQ answers** (pricing, timeline, revisions, maintenance) | Published answers contain **no prices, durations or guarantees**; they say these are agreed per project. Confirm they match how you work (in particular that revisions and maintenance are offered as described). | FAQs |
| 10 | **Quote form budget currency / ranges** | Example intake options from the brief (`Under $500` … `$3,000+`). They are choices in a form, not published prices. | Settings → Quote form |
| 11 | **Response-time promise** | The mock-up's "Quick Response — We usually reply within 24 hours" is **not published** (unverified). The strip shows "Direct Communication / No Obligation / Tailored Solutions". The success message promises no timescale. | Pages → Home → FAQ → Assurance strip; Settings → Quote form |
| 12 | **Privacy notice**: controller identity and contact, retention period, lawful basis, hosting location | A technically accurate draft is published so the form can link to it; it states that these details will be added, and the page is `noindex`. **Have it reviewed before launch.** | Pages → Privacy Notice; Settings → Data retention |
| 13 | **Quote retention period** | `0` = keep until deleted manually; soft-deleted requests are purged after 30 days | Settings → Data retention |
| 14 | **SMTP provider and notification recipients** | Email is off; invitations/reset links are shown once in the admin UI | Server environment (`SMTP_*`), Settings → Notifications |
| 15 | **First admin account email** | None exists until you run `npm run create-admin` with your own email and password | Server CLI |
| 16 | **Terms page** | Exists only as an unpublished draft with a placeholder (returns 404 publicly) | Pages → Terms |
| 17 | **Languages** | English only; no other language is assumed | — |
| 18 | **Tool proficiency** ("Tools I Use": VS Code, React, Node.js, MariaDB, Express, Tailwind CSS, Figma, GitHub) | Published as in the approved design (MongoDB → MariaDB). Remove any tool that is not genuinely used. | Tools |
| 19 | **Logo / favicon** | Default `</>` mark and a generated favicon | Settings → Brand |
| 20 | **Social sharing (Open Graph) image** | None set → shares show a text-only card | SEO → Site-wide defaults |

## Wording taken from the approved reference (review if you wish)

These phrases appear in the approved homepage mock-up and are published as supplied: "real business results",
"deliver real results", "result-driven websites", "Sell more online", "Online stores that sell more and grow
your brand". They are marketing statements, not measured outcomes; edit them in Pages / Services if you prefer
more conservative wording.

## Assets

- `web-development-hero.webp`, `ecommerce-service.webp`, `responsive-design-showcase.webp` are **conceptual
  illustrations** (imported into the media library with that description). Only the first is used (hero).
  None is presented as a real project.
- `sample-office-portrait.webp` is AI-generated and is **not** in the project.
