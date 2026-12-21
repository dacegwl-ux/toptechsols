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

const SETS = {};
for (const [path, src] of Object.entries(FILES)) {
  const m = path.match(/cards\/([\w-]+)\/([\w-]+)\/(\d+)-[^/]+\.webp$/);
  if (!m) continue;
  const key = `${m[1]}/${m[2]}`;
  (SETS[key] ||= [])[Number(m[3]) - 1] = { src, ...(META[`${key}/${m[3]}`] || {}) };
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

const STEP = 1500;

/*
  Stacked photos that cross-fade. They play while the card is hovered or focused; on touch
  screens (no hover) they play while the card sits in the middle of the screen. When the
  pointer leaves, the set returns to the first photo. Reduced motion: first photo only.
  `host` is the selector of the card element that the hover is read from.
*/
export function CardGallery({ images, alt = '', host = 'li', className = "" }) {
  const ref = useRef(null);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const card = ref.current?.closest(host);
    if (!card || images.length < 2) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const on = () => setPlaying(true);
    const off = () => { setPlaying(false); setAt(0); };
    const touch = window.matchMedia?.('(hover: none)').matches;
    let io;
    if (touch && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(([e]) => (e.isIntersecting ? on() : off()), { rootMargin: '-30% 0px -30% 0px' });
      io.observe(card);
    } else {
      card.addEventListener('pointerenter', on);
      card.addEventListener('pointerleave', off);
      card.addEventListener('focusin', on);
      card.addEventListener('focusout', off);
    }
    return () => {
      io?.disconnect();
      card.removeEventListener('pointerenter', on);
      card.removeEventListener('pointerleave', off);
      card.removeEventListener('focusin', on);
      card.removeEventListener('focusout', off);
    };
  }, [host, images.length]);

  useEffect(() => {
    if (!playing) return undefined;
    // First change comes quickly so the hover visibly does something.
    const first = window.setTimeout(() => setAt((i) => (i + 1) % images.length), 450);
    const timer = window.setInterval(() => setAt((i) => (i + 1) % images.length), STEP);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, [playing, images.length]);

  return (
    <span ref={ref} className={`cgl${playing ? ' is-playing' : ''} ${className}`} style={{ '--step': `${STEP}ms` }}>
      {images.map((img, i) => (
        // Each photo carries its own SEO text as schema.org ImageObject microdata.
        <span key={img.src} className="cgl-item" itemScope itemType="https://schema.org/ImageObject">
          <img
            src={img.src}
            alt={img.alt || (i === 0 ? alt : '')}
            aria-hidden={i === 0 ? undefined : 'true'}
            className={i === at ? 'is-on' : ''}
            itemProp="contentUrl"
            width="800"
            height="800"
            loading="lazy"
            decoding="async"
          />
          {img.title ? <meta itemProp="name" content={img.title} /> : null}
          {img.caption ? <meta itemProp="caption" content={img.caption} /> : null}
          {img.description ? <meta itemProp="description" content={img.description} /> : null}
          {img.keyword ? <meta itemProp="keywords" content={[img.keyword, img.keywords].filter(Boolean).join('; ')} /> : null}
          <meta itemProp="creditText" content="TopTechSolutions" />
        </span>
      ))}
      {images.length > 1 ? (
        <span className="cgl-bars" aria-hidden="true">
          {images.map((img, i) => <i key={img.src} className={i < at ? 'is-done' : i === at ? 'is-now' : ''} />)}
        </span>
      ) : null}
    </span>
  );
}
