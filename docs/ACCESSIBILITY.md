# Accessibility

Target: WCAG 2.1 AA. Automated checks pass (below); a manual audit with assistive technology has **not** been done.

## Implemented

- **Semantics** — landmarks (`header`, `nav` with labels, `main`, `footer`), one `<h1>` per page, ordered
  headings, lists for lists, `figure`/`figcaption` for the comparison demo, breadcrumbs with `aria-current`.
- **Skip link** to `<main>`; focus moves to `<main>` after client-side navigation; the page title updates.
- **Visible focus** — 3 px outline on every focusable element (tested).
- **Keyboard**
  - Header: all links reachable; mobile menu button with `aria-expanded`/`aria-controls`; Escape closes it and
    returns focus.
  - FAQ: real `<button>`s with `aria-expanded`/`aria-controls`, `role="region"` panels, ↑ ↓ Home End between
    questions, Enter/Space to toggle. Answers stay in the HTML (visible without JavaScript).
  - Before/after demo: a native range input (arrow keys, Home/End, drag, tap) with a descriptive label,
    `aria-valuetext` ("52% before, 48% after") and the "conceptual demo" caption as its description.
  - Admin dialogs trap focus, close on Escape and return focus; toasts are announced in a live region.
- **Forms** — visible labels, required/optional marked in text (not colour only), `aria-invalid` +
  `aria-describedby` per field, an error summary that receives focus and links to each field, a success message
  that receives focus, input kept on every error, single column on phones, correct `autocomplete`/`inputmode`.
  The honeypot is hidden from assistive technology and removed from the tab order.
- **Contrast** — navy `#0B1F3A` on white is 16.5:1; buttons and links use the darker `#0B62CE` (5.75:1 with white, 5.2:1 on the ice panel); the bright accent `#1684E8` (3.8:1) is used only for large headline text and icons.
  The theme editor **refuses** colour changes that drop below the required ratios.
- **Touch targets** — buttons and nav links ≥ 44 px tall (tested at 5 widths).
- **Motion** — `prefers-reduced-motion` disables smooth scrolling, transitions and animations.
- **Images** — alt text fields on every image; decorative images use empty `alt`; icons are `aria-hidden`
  and always accompanied by text; brand logos in "Tools I Use" sit next to their names.
- **Responsive** — no horizontal scrolling at 320, 375, 768, 1024 and 1440 px (public site) and at 375 px (admin).

## Automated results (15 Nov 2026)

`e2e/accessibility.spec.js` runs axe-core with the WCAG 2.0/2.1 A and AA rule sets on 9 public routes at
1440 px and 375 px, the homepage with the FAQ open + mobile menu open + form errors showing, the admin
sign-in, and 12 admin screens: **20/20 tests pass, 0 violations**. (The first run found one real issue — the
logo link's accessible name did not match its visible text — which was fixed.)

## Checklist for a manual pass (not yet done)

- [ ] Screen reader walk-through: NVDA + Firefox, VoiceOver + Safari (macOS and iOS), TalkBack + Chrome.
- [ ] 200 % and 400 % browser zoom; Windows High Contrast / forced colours.
- [ ] Rich-text editor in the admin with a screen reader (uses `contenteditable`).
- [ ] Alt text written for real portrait and project screenshots once supplied.
- [ ] Review with a person who relies on assistive technology.

Automated tools find only part of all accessibility problems; the manual checks above are still required.
