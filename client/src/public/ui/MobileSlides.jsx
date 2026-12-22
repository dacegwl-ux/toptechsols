import { Children, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/*
  Phone homepage building blocks:
  - useSwipe: horizontal finger swipes that leave vertical page scrolling alone.
  - Pager: numbered page buttons (with arrows), like the desktop services section.
  - Paged: a row of N cards per page; the row slides to the next page on a swipe or a number tap.
  - PageFlip: one card at a time that turns away like a book page as you swipe.
*/

const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Calls onMove(dx, width) while a horizontal drag is in progress and onEnd(dx, width) on release.
// The drag only starts once the finger has moved further sideways than down.
export function useSwipe(ref, { onMove, onEnd }) {
  const handlers = useRef({ onMove, onEnd });
  useEffect(() => { handlers.current = { onMove, onEnd }; });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let start = null;
    let dragging = false;
    const down = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      dragging = false;
    };
    const move = (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!dragging) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) {
          if (Math.abs(dy) > 12) start = null; // vertical scroll: let the page move
          return;
        }
        dragging = true;
        el.setPointerCapture?.(e.pointerId);
      }
      handlers.current.onMove?.(dx, el.clientWidth || 1);
    };
    const up = (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      if (dragging) handlers.current.onEnd?.(dx, el.clientWidth || 1);
      start = null;
      dragging = false;
    };
    // A drag that ends on a link must not also follow the link.
    const click = (e) => { if (el.dataset.dragged === '1') { e.preventDefault(); e.stopPropagation(); el.dataset.dragged = ''; } };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('click', click, true);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('click', click, true);
    };
  }, [ref]);
}

export function Pager({ count, at, go, label = 'Page', dark = false }) {
  if (count < 2) return null;
  return (
    <nav className={`mh-pager${dark ? ' is-dark' : ''}`} aria-label={`${label} pages`}>
      <button type="button" className="mh-pager-arrow" aria-label="Previous page" disabled={at === 0} onClick={() => go(at - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
      {Array.from({ length: count }, (_, i) => (
        <button key={i} type="button" className={`mh-pager-num${i === at ? ' is-current' : ''}`} aria-label={`${label} page ${i + 1}`} aria-current={i === at ? 'true' : undefined} onClick={() => go(i)}>{i + 1}</button>
      ))}
      <button type="button" className="mh-pager-arrow" aria-label="Next page" disabled={at === count - 1} onClick={() => go(at + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
    </nav>
  );
}

// Slides between pages of children. `perPage` children share one row; the whole row moves.
export function Paged({ children, perPage = 3, label, dark = false, className = '', at: controlled, onChange, pager = true, fit = false }) {
  const items = Children.toArray(children);
  const pages = [];
  for (let i = 0; i < items.length; i += perPage) pages.push(items.slice(i, i + perPage));
  const [own, setOwn] = useState(0);
  const at = Math.min(controlled ?? own, Math.max(0, pages.length - 1));
  const go = (i) => {
    const next = Math.max(0, Math.min(pages.length - 1, i));
    if (onChange) onChange(next); else setOwn(next);
  };
  const viewport = useRef(null);
  const track = useRef(null);
  // With `fit`, the row takes the height of the page on screen (pages of different heights).
  const [height, setHeight] = useState(null);
  useEffect(() => {
    if (!fit) return;
    const page = track.current?.children[at];
    if (page) setHeight(page.offsetHeight);
  }, [fit, at]);
  useSwipe(viewport, {
    onMove: (dx) => {
      const el = track.current;
      if (!el) return;
      viewport.current.dataset.dragged = '1';
      const edge = (at === 0 && dx > 0) || (at === pages.length - 1 && dx < 0) ? 0.3 : 1; // resist past the ends
      el.style.transition = 'none';
      el.style.transform = `translate3d(calc(${-at * 100}% + ${dx * edge}px),0,0)`;
    },
    onEnd: (dx, w) => {
      const target = Math.abs(dx) > w * 0.18 ? Math.max(0, Math.min(pages.length - 1, at + (dx < 0 ? 1 : -1))) : at;
      const el = track.current;
      if (el) { el.style.transition = ''; el.style.transform = `translate3d(${-target * 100}%,0,0)`; }
      if (target !== at) go(target);
      setTimeout(() => { if (viewport.current) viewport.current.dataset.dragged = ''; }, 0);
    },
  });
  return (
    <div className={`mh-paged ${className}`}>
      <div className="mh-paged-viewport" ref={viewport}>
        <div className={`mh-paged-track${fit ? ' is-fit' : ''}`} ref={track} style={{ transform: `translate3d(${-at * 100}%,0,0)`, height: fit && height ? height : undefined }}>
          {pages.map((page, pi) => (
            <ul key={pi} className={`mh-paged-page${pi === at ? ' is-current' : ''}`} style={{ '--per': perPage }} aria-hidden={pi === at ? undefined : 'true'} inert={pi !== at || undefined}>
              {page.map((child, ci) => <li key={ci} style={{ '--i': ci }}>{child}</li>)}
            </ul>
          ))}
        </div>
      </div>
      {pager ? <Pager count={pages.length} at={at} go={go} label={label} dark={dark} /> : null}
    </div>
  );
}

/*
  One card at a time. Swiping left turns the top card away like a page (it rotates around its
  left edge, with a shadow sweeping across); swiping right turns the previous page back in.
*/
export function PageFlip({ children, at, onChange, label, dark = false }) {
  const cards = Children.toArray(children);
  const count = cards.length;
  const box = useRef(null);
  const [drag, setDrag] = useState(0); // -1..1, negative = turning forward
  const go = (i) => onChange(Math.max(0, Math.min(count - 1, i)));
  useSwipe(box, {
    onMove: (dx, w) => {
      box.current.dataset.dragged = '1';
      let p = Math.max(-1, Math.min(1, dx / (w * 0.85)));
      if ((p < 0 && at === count - 1) || (p > 0 && at === 0)) p *= 0.15;
      setDrag(p);
    },
    onEnd: (dx, w) => {
      setDrag(0);
      if (Math.abs(dx) > w * 0.2) go(at + (dx < 0 ? 1 : -1));
      setTimeout(() => { if (box.current) box.current.dataset.dragged = ''; }, 0);
    },
  });
  const still = reducedMotion();
  return (
    <div className="mh-flip-wrap">
      <div className={`mh-flip${drag ? ' is-dragging' : ''}`} ref={box}>
        {cards.map((card, i) => {
          // turned: 0 = flat on the stack, 1 = fully turned over to the left
          let turned = i < at ? 1 : 0;
          if (drag < 0 && i === at) turned = -drag;
          if (drag > 0 && i === at - 1) turned = 1 - drag;
          const depth = i - at; // cards further down the stack sit slightly lower and smaller
          const style = still ? undefined : {
            '--turn': turned,
            '--depth': Math.max(0, Math.min(depth, 3)),
            zIndex: i < at ? 40 + i : 30 - i,
          };
          const hidden = i !== at;
          return (
            <div key={i} className={`mh-flip-page${turned > 0 ? ' is-turning' : ''}${i < at ? ' is-turned' : ''}${hidden ? ' is-back' : ''}`} style={style} aria-hidden={hidden ? 'true' : undefined} inert={hidden || undefined}>
              {card}
              <span className="mh-flip-shade" aria-hidden="true" />
            </div>
          );
        })}
      </div>
      <Pager count={count} at={at} go={go} label={label} dark={dark} />
    </div>
  );
}
