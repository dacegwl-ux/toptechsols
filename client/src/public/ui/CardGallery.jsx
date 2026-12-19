import { useEffect, useRef, useState } from 'react';
import './card-gallery.css';

/*
  Photo sets for the service and business-challenge cards (three square images each, shipped
  with the site so they go live with a normal deploy). Files are named <key>-<n>.webp:
    services:   the service slug (both e-commerce services share "e-commerce")
    challenges: the challenge kind from challengeSymbol() (conversion, visibility, speed, ...)
*/
const FILES = import.meta.glob('../../assets/cards/**/*.webp', { eager: true, query: '?url', import: 'default' });

const SETS = {};
for (const [path, url] of Object.entries(FILES)) {
  const m = path.match(/cards\/(\w+)\/(.+)-(\d+)\.webp$/);
  if (!m) continue;
  const key = `${m[1]}/${m[2]}`;
  (SETS[key] ||= [])[Number(m[3]) - 1] = url;
}

const SERVICE_ALIAS = { 'e-commerce-solutions': 'e-commerce', 'ecommerce-development': 'e-commerce' };
export const serviceGallery = (slug) => SETS[`services/${SERVICE_ALIAS[slug] || slug}`]?.filter(Boolean) || null;
export const challengeGallery = (kind) => SETS[`challenges/${kind}`]?.filter(Boolean) || null;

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
      {images.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={i === 0 ? alt : ''}
          aria-hidden={i === 0 ? undefined : 'true'}
          className={i === at ? 'is-on' : ''}
          width="800"
          height="800"
          loading="lazy"
          decoding="async"
        />
      ))}
      {images.length > 1 ? (
        <span className="cgl-bars" aria-hidden="true">
          {images.map((src, i) => <i key={src} className={i < at ? 'is-done' : i === at ? 'is-now' : ''} />)}
        </span>
      ) : null}
    </span>
  );
}
