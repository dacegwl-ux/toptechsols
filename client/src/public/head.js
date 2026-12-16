import { buildHead, headTags } from '../../../shared/seo.js';

// Keeps <title>, meta tags and JSON-LD in sync after client-side navigation.
// The server renders the same tags (marked data-head) for the first load.
export function applyHead({ site, route, path }) {
  if (typeof document === 'undefined') return;
  const head = buildHead({ site, route, path });
  document.title = head.title;
  let favicon=document.head.querySelector('link[rel="icon"][data-head]');
  if (!favicon) {favicon=document.createElement('link');favicon.rel='icon';favicon.setAttribute('data-head','');document.head.appendChild(favicon);}
  const iconUrl=site.brand?.favicon?.thumbUrl || '/favicon.svg';
  if (favicon.getAttribute('href')!==iconUrl) favicon.setAttribute('href',iconUrl);
  document.head.querySelectorAll('meta[data-head], link[rel="canonical"][data-head], script[type="application/ld+json"][data-head]').forEach((el) => el.remove());
  for (const t of headTags(head)) {
    const el = document.createElement(t.tag);
    for (const [k, v] of Object.entries(t.attrs)) el.setAttribute(k, v);
    el.setAttribute('data-head', '');
    document.head.appendChild(el);
  }
  for (const item of head.jsonLd) {
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.setAttribute('data-head', '');
    el.textContent = JSON.stringify(item);
    document.head.appendChild(el);
  }
}
