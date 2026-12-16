# Content model

## Pages are ordered lists of sections

A page's content document is `{ "sections": [ { "id", "type", "visible", "data" } ] }`.

- `id` — lowercase anchor id, unique within the page (`/#faq`, `/#quote` …).
- `type` — one of the section types below. Each type declares typed fields in
  [`shared/sections.js`](../shared/sections.js); the admin editor is generated from those descriptors and the
  API sanitises every save with the same descriptors (unknown keys dropped, lengths capped, URLs and icons
  allow-listed, rich text sanitised).
- `visible` — hidden sections stay in the draft but are never sent to the public site.

| Type | Used for | Data source |
|---|---|---|
| `hero` | Headline, paragraph, 2 CTAs, image (illustration or portrait), before/after demo | section data |
| `capabilities` | Compact capability strip | section data (list) |
| `services` | Service cards | Services collection |
| `projects` | Featured or all projects | Portfolio collection |
| `differentiators` | Why work with me | section data (list) |
| `process` | How I work (numbered steps) | section data (list) |
| `tools` | Technology grid | Tools collection |
| `about` | Compact About with points + CTA + portrait | section data |
| `team` | Meet the Team cards | Team collection |
| `quote` | Quote form | Settings → Quote form options |
| `faq` | Accordion + optional assurance strip | FAQ collection |
| `page_header` | H1 area for supporting pages | section data |
| `rich_text`, `image_text`, `cta_banner` | Generic blocks | section data |
| `services_detail` | Full service descriptions | Services collection |
| `contact_details` | Verified contact details | Settings → Contact (empty values hidden) |

Collection-backed sections render nothing when the collection has no published items, so there are never
broken empty sections. Exactly one section per page renders the `<h1>` (the first `hero`/`page_header`; if
there is none, the page title is used).

Image fields store `{ mediaId, alt }`. URLs, sizes and `srcset` are resolved from the media library when the
page is read, so replacing a file or editing alt text updates every page that uses it.

## Draft → preview → publish → rollback

| State | Stored in | Public? |
|---|---|---|
| Working draft | `pages.draft_json` (+ `draft_dirty` flag) | No |
| Published version | `content_revisions` row referenced by `pages.published_revision_id` | Yes |
| History | all `content_revisions` rows for the page (`publish`, `rollback`, `seed`) | No |

- **Save draft** — validates and stores the draft. Nothing changes publicly.
- **Preview** — renders the draft with the real public components at `/admin/preview/:id`, from an
  authenticated `no-store` endpoint. Not public, not cached, `noindex`.
- **Publish** — one transaction creates a new immutable revision and points the page at it; the public cache
  is invalidated so the live HTML changes on the next request.
- **Rollback** — copies an earlier revision into a **new** revision and publishes it (history is append-only);
  or loads it into the draft only.
- **Unpublish** — the page returns 404 publicly; draft and history are kept. The homepage cannot be unpublished
  (use maintenance mode).

Per-page SEO fields (`meta_title`, `meta_description`, `canonical_url`, `noindex`, social image) are stored on
the page row and apply immediately (audit-logged).

## Collections

| Collection | Table(s) | Status | Notes |
|---|---|---|---|
| Portfolio | `projects`, `project_tags`, `project_sections`, `project_images` | draft / published | `featured`, order, `noindex`, live URL shown only if **verified** |
| Services | `services` | draft / published | card summary + full details; own page at `/services/:slug` |
| FAQs | `faqs` | draft / published | answers feed the FAQPage JSON-LD where the FAQ is visible |
| Team | `team_members` | draft / published | name, role, bio, photo; Person JSON-LD where the section is shown |
| Tools | `tools` | draft / published | built-in logo key or uploaded logo |
| Navigation | `navigation_items` | visible flag | header, footer quick links, footer services, footer legal |
| Social links | `social_links` | visible + **verified** | shown only with URL + visible + verified |
| Redirects | `redirects` | active flag | 301/302, loop and system-path protection |

Collection changes are live as soon as an item with status *published* is saved (each change is audit-logged).

## Settings groups

`brand`, `theme` (contrast-guarded), `contact`, `seo`, `layout` (header button, footer text), `quoteForm`,
`notifications`, `integrations`, `maintenance`, `retention`. Schemas and defaults:
[`server/src/services/settings.js`](../server/src/services/settings.js).

## Seed content

`database/seeds/content.js` contains only copy from the approved reference and brief. Unknown facts are left
empty (hidden) or stored as hidden/unpublished placeholders — see [CONTENT_TODO.md](../CONTENT_TODO.md).
The seed is idempotent and never overwrites existing rows.
