import { useEffect, useRef, useState } from 'react';
import './card-gallery.css';

import META from '../../assets/cards/meta.json';

/*
  Photo sets for the service, business-challenge and industry cards (three square images each,
  shipped with the site so they go live with a normal deploy). Files live at
  assets/cards/<group>/<key>/<n>-<seo-file-name>.webp and their SEO text (ALT text, title,
  caption, description, keywords) is in assets/cards/meta.json under "<group>/<key>/<n>".
    services:   the service slug (both e-commerce services share "e-commerce")
    challenges: the challenge kind from challengeSymbol() (conversion, visibility, speed, ...)
    industries: see INDUSTRY below
*/
const FILES = import.meta.glob('../../assets/cards/*/*/*.webp', { eager: true, query: '?url', import: 'default' });
// 400px copies of every photo (same folders) so phones and small cards download a quarter of the bytes.
const SMALL = import.meta.glob('../../assets/cards-sm/*/*/*.webp', { eager: true, query: '?url', import: 'default' });

const SETS = {};
for (const [path, src] of Object.entries(FILES)) {
  const m = path.match(/cards\/([\w-]+)\/([\w-]+)\/(\d+)-[^/]+\.webp$/);
  if (!m) continue;
  const key = `${m[1]}/${m[2]}`;
  const small = SMALL[path.replace('/cards/', '/cards-sm/')];
  (SETS[key] ||= [])[Number(m[3]) - 1] = { src, small, ...(META[`${key}/${m[3]}`] || {}) };
}
const set = (key) => SETS[key]?.filter(Boolean) || null;

const SERVICE_ALIAS = { 'e-commerce-solutions': 'e-commerce', 'ecommerce-development': 'e-commerce' };
export const serviceGallery = (slug) => set(`services/${SERVICE_ALIAS[slug] || slug}`);
export const challengeGallery = (kind) => set(`challenges/${kind}`);

const INDUSTRY = [
  [/fintech|financ|bank/i, 'finance'],
  [/health|clinic|hospital(?!ity)|medical/i, 'healthcare'],
  [/education|school|academ|course|learning/i, 'education'],
  [/e-?commerce|online store|retail/i, 'ecommerce'],
  [/real estate|property/i, 'real-estate'],
  [/manufactur|factory/i, 'manufacturing'],
  [/startup|saas/i, 'startups'],
  [/logistic|transport|delivery/i, 'logistics'],
];
export const industryGallery = (title = '') => {
  const key = INDUSTRY.find(([re]) => re.test(title))?.[1];
  return key ? set(`industries/${key}`) : null;
};

// Customized business software (the /custom-solutions cards), matched by card title.
const SOFTWARE = [
  [/\berp\b/i, 'erp'],
  [/\bcrm\b/i, 'crm'],
  [/inventory|stock/i, 'inventory'],
  [/booking|appointment/i, 'booking'],
  [/administration portal|admin portal/i, 'admin-portals'],
  [/customer management/i, 'customer-management'],
  [/learning management|\blms\b/i, 'lms'],
  [/saas/i, 'saas'],
  [/\bai\b.*assistant|assistant/i, 'ai-assistants'],
];
export const softwareGallery = (title = '') => {
  const key = SOFTWARE.find(([re]) => re.test(title))?.[1];
  return key ? set(`software/${key}`) : null;
};

// The three homepage "Technology built around your business" cards, matched by card title.
const SECTION = [
  [/digital experience|websites?\b.*apps?/i, 'digital'],
  [/connected|automat|integration/i, 'connected'],
  [/scalable|complete control|dashboard/i, 'control'],
];
export const sectionGallery = (title = '') => {
  const key = SECTION.find(([re]) => re.test(title))?.[1];
  return key ? set(`sections/${key}`) : null;
};

const STEP = 2600;
const FIRST = 900;

/*
  Stacked photos with a short cross-fade and three dots underneath (never on top of the photo,
  which carries its own text). With a mouse they play while the card is hovered or focused and
  return to the first photo when the pointer leaves. On touch screens nothing plays by itself:
  a sideways swipe on the photo shows the next or previous one. Reduced motion: no autoplay.
  `host` is the selector of the card element that the hover is read from.
*/
export function CardGallery({ images, alt = '', host = 'li', className = "" }) {
  const ref = useRef(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  // Only the first photo is downloaded with the page; the others load once the visitor shows
  // interest (hover, focus or a touch on the card), which keeps the first load light.
  const [armed, setArmed] = useState(false);
  const count = images.length;

  useEffect(() => {
    const frame = ref.current;
    const card = frame?.closest(host);
    if (!frame || !card || count < 2) return undefined;
    const touch = window.matchMedia?.('(hover: none)').matches;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    // Swipe (any pointer that is a finger or pen): left = next photo, right = previous.
    let start = null;
    const down = (e) => { setArmed(true); if (e.pointerType !== 'mouse') start = { x: e.clientX, y: e.clientY }; };
    const up = (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) < 35 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      setAt((i) => (i + (dx < 0 ? 1 : count - 1)) % count);
      // A swipe is not a tap: stop the click that may follow from opening the card's link.
      const block = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      frame.addEventListener('click', block, { capture: true, once: true });
      window.setTimeout(() => frame.removeEventListener('click', block, { capture: true }), 400);
    };
    const cancel = () => { start = null; };
    frame.addEventListener('pointerdown', down);
    frame.addEventListener('pointerup', up);
    frame.addEventListener('pointercancel', cancel);
    const on = () => { setArmed(true); setPlaying(true); };
    const off = () => { setPlaying(false); setAt(0); };
    const hover = !touch && !still;
    if (hover) {
      card.addEventListener('pointerenter', on);
      card.addEventListener('pointerleave', off);
      card.addEventListener('focusin', on);
      card.addEventListener('focusout', off);
    }
    return () => {
      frame.removeEventListener('pointerdown', down);
      frame.removeEventListener('pointerup', up);
      frame.removeEventListener('pointercancel', cancel);
      if (hover) {
        card.removeEventListener('pointerenter', on);
        card.removeEventListener('pointerleave', off);
        card.removeEventListener('focusin', on);
        card.removeEventListener('focusout', off);
      }
    };
  }, [host, count]);

  useEffect(() => {
    if (!playing) return undefined;
    let timer;
    const first = window.setTimeout(() => {
      setAt((i) => (i + 1) % count);
      timer = window.setInterval(() => setAt((i) => (i + 1) % count), STEP);
    }, FIRST);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, [playing, count]);

  return (
    <span className={`cgl-wrap ${className}`}>
    <span ref={ref} className={`cgl${playing ? ' is-playing' : ''}${count > 1 ? ' is-swipe' : ''}`}>
      {images.map((img, i) => (
        // Each photo carries its own SEO text as schema.org ImageObject microdata.
        <span key={img.src} className="cgl-item" itemScope itemType="https://schema.org/ImageObject">
          {i === 0 || armed ? <img
            src={img.small || img.src}
            srcSet={img.small ? `${img.small} 400w, ${img.src} 800w` : undefined}
            sizes={img.small ? '(min-width: 64rem) 360px, (min-width: 40rem) 45vw, 50vw' : undefined}
            alt={img.alt || (i === 0 ? alt : '')}
            aria-hidden={i === 0 ? undefined : 'true'}
            className={i === at ? 'is-on' : ''}
            itemProp="contentUrl"
            width="800"
            height="800"
            loading="lazy"
            decoding="async"
          /> : <link itemProp="contentUrl" href={img.src} />}
          {img.title ? <meta itemProp="name" content={img.title} /> : null}
          {img.caption ? <meta itemProp="caption" content={img.caption} /> : null}
          {img.description ? <meta itemProp="description" content={img.description} /> : null}
          {img.keyword ? <meta itemProp="keywords" content={[img.keyword, img.keywords].filter(Boolean).join('; ')} /> : null}
          <meta itemProp="creditText" content="TopTechSolutions" />
        </span>
      ))}
    </span>
    {count > 1 ? (
      <span className="cgl-dots" aria-hidden="true">
        {images.map((img, i) => <i key={img.src} className={i === at ? 'is-on' : ''} />)}
      </span>
    ) : null}
    </span>
  );
}
