# Admin guide

Sign in at `/admin`. What you see depends on your role ([PERMISSIONS.md](PERMISSIONS.md)).

## Editing a page (including every homepage section)

1. **Pages & sections → Home** (or any page).
2. Pick a section on the left; edit its fields on the right. Use ↑ ↓ to reorder, the eye to hide/show,
   **Add** for a new block, **Remove** to delete one.
3. **Save draft** — nothing is public yet. A red "Unsaved changes" badge and a browser prompt protect you from
   losing edits.
4. **Preview draft** — opens the draft exactly as visitors would see it (links and the form are disabled there).
5. **Publish** — the live page changes immediately.
6. **History** tab — every published version; *Roll back to this* re-publishes an older version,
   *Load into draft* brings it back for editing only.
7. **SEO** tab — title, description, canonical, social image, noindex, with a search-result preview.

## Other content

- **Portfolio** — name, slug, category, summary, tags, case-study sections, gallery, cover image, featured,
  order, status. A live URL appears publicly only when "I have verified this live URL" is on. Keep *noindex* on
  until the case study has real content.
- **Services / FAQs / Tools** — add, edit, reorder, set *Published* or *Draft*.
- **Navigation & footer** — header and footer links, header button, footer text, social links (URL + verified).
- **Media library** — upload JPEG/PNG/WebP/AVIF (max size set by `MAX_UPLOAD_MB`). Files are checked,
  metadata is stripped and responsive WebP/AVIF sizes are generated. Set **alt text**. *Replace file* updates
  the image everywhere it is used. An image that is still in use cannot be destroyed — it is hidden from the
  library until nothing references it.
- **SEO** — site-wide defaults (set the **canonical base URL** to your real domain), an overview of every URL
  with its search snippet, and redirects.

## Quote requests

List with search, status/assignee filters, sorting and pagination → open a request to change status
(New → Contacted → In progress → Closed, or Spam), assign it, and add **internal notes** (never shown publicly).
**Export CSV** exports the current filter. *Delete* moves a request to "Deleted" (restorable) until the
retention job erases it; super admins can delete permanently.

## Settings (super admin)

Brand, theme colours (a change is refused if text would become unreadable), contact details, quote-form
options, email notifications, analytics ID (visitors are asked for consent first), maintenance mode, data
retention. Editors can change quote-form options, SEO defaults and header/footer text only.

## Users (super admin)

*Invite user* creates the account and a one-time link (emailed if SMTP is configured, otherwise shown once to
copy). *Password link* creates a reset link and signs the user out everywhere. Change roles or deactivate
users in the list; changes apply immediately. The **Audit log** shows who changed what and when.

## Your account

Key icon (top right) → change your password. Sessions end after 30 minutes of inactivity or 8 hours.

## Bulk image upload (all card images at once)

**Admin → Bulk image upload** places many images in one go, using the names from the image list workbook
(“Suggested file name” column). Click **Download file-name list** on that page for the same list as a CSV.

1. Save each generated image under its list name, for example `services-digital-marketing.png` or
   `conversion-fluent.png`. Any extension works (PNG, JPEG, WebP, AVIF). A number at the start
   (`16-…`), `(1)` or `copy` at the end, capital letters and accents (`cafes` / `caf-s`) are all accepted.
2. Drag all the files onto the page (or click **Select images**). Each file shows where it will go;
   files that match nothing are marked in red. Rename them and add them again.
3. Click **Upload N images**. The files are sent one by one, with a progress bar and a green tick per file.
   Each image goes to every place its card appears (for example `process-discover` updates the Home,
   About and Services pages; `banner-cta` updates every call-to-action band).

What happens behind the scenes:
- Services, portfolio projects and the article card image are set on their own records.
- Card images inside page sections are changed in the draft **and** the live page. Each change is saved as
  a new published revision (“Bulk image upload: …”), so it can be rolled back from the page’s history.
- Package, free-offer, homepage-tile and “What Makes Us Different” cards, and the 3D icons, are built into
  the design; their images are kept in the `card_images` setting. Uploading a new one replaces the old one.
- Previous images stay in the Media library.

Rows marked **Real photo** (Bellavista, IQRA, the team photo) need real screenshots or photos, not AI images.
