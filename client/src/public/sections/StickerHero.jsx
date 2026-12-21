// Homepage hero: a big, bold, centred headline. Hovering (or tapping) a letter pops a hand-drawn
// sticker about something we do (see heroStickers.jsx); on load a few stickers pop on their own.
// All copy comes from the CMS hero block; the stats are live counts from the site's own data.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SmartLink } from '../ui/SmartLink.jsx';
import { useSite } from '../site.jsx';
import { STICKERS } from './heroStickers.jsx';
import './sticker-hero.css';

const DEMO_START = 1100;
const DEMO_EACH = 1500;

// "Your Challenge. / Our Technology. / Your Success." with the accent line highlighted.
function headlineLines(data) {
  const lines = String(data.titleLine || '').split(' / ').map((s) => s.trim()).filter(Boolean);
  const accent = String(data.titleAccent || '').trim();
  const out = lines.map((text) => ({ text, accent: !!accent && text === accent }));
  if (accent && !lines.includes(accent)) out.push({ text: accent, accent: true });
  return out;
}

const stickerFor = (ch) => STICKERS[String(ch).toUpperCase()] || null;

// One line of the headline, split into words (kept together) and letters (hover targets).
function Line({ text, accent, li }) {
  return (
    <span className={`tsh-line${accent ? ' tsh-line--accent' : ''}`} style={{ '--i': li }}>
      <span className="tsh-line-in">
        {text.split(' ').map((word, wi, words) => (
          <span className="tsh-word" key={wi}>
            {[...word].map((ch, ci) => (
              <span key={ci} className={`tsh-l${stickerFor(ch) ? ' has-sticker' : ''}`} data-l={stickerFor(ch) ? ch.toUpperCase() : undefined}>{ch}</span>
            ))}
            {wi < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </span>
  );
}

function useStats() {
  const site = useSite();
  const out = [];
  const projects = site.projects?.length || 0;
  const services = site.services?.length || 0;
  const tools = site.tools?.length || 0;
  if (services) out.push({ value: services, label: 'Services', sub: 'we offer' });
  if (tools) out.push({ value: tools, label: 'Technologies', sub: 'in our stack' });
  if (projects) out.push({ value: projects, label: 'Projects', sub: 'in our portfolio' });
  return out;
}

export function StickerHero({ id, data = {}, trust = [] }) {
  const lines = headlineLines(data);
  const stats = useStats();
  const primary = data.primaryCta?.label ? data.primaryCta : null;
  const secondary = data.secondaryCta?.label ? data.secondaryCta : null;
  const titleId = `${id || 'hero'}-title`;

  const sectionRef = useRef(null);
  const titleRef = useRef(null);
  const touched = useRef(false);
  const [sticker, setSticker] = useState(null);
  const counter = useRef(0);

  // Place the sticker centred above the letter, kept inside the hero; below it if there is no room.
  const popAt = useCallback((el) => {
    const host = sectionRef.current;
    const key = el?.dataset?.l;
    if (!host || !key || !STICKERS[key]) return;
    const h = host.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const w = Math.min(180, Math.max(128, h.width * 0.13));
    const tall = w * 0.7 + 46;
    const half = w / 2 + 8;
    const x = Math.min(h.width - half, Math.max(half, r.left - h.left + r.width / 2));
    const above = r.top - h.top - tall + r.height * 0.18;
    const below = above < 8;
    const y = below ? r.bottom - h.top - r.height * 0.15 : above;
    counter.current += 1;
    const tilt = ((counter.current * 37) % 17) - 8;
    setSticker({ key, x, y, w, tilt, n: counter.current });
  }, []);

  const onOver = (e) => {
    const el = e.target.closest?.('[data-l]');
    if (!el) return;
    touched.current = true;
    if (el.dataset.l !== sticker?.key || e.pointerType === 'touch') popAt(el);
  };

  // A short intro: pop a sticker on the first letter of each line's last word, once.
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const title = titleRef.current;
    if (!title) return undefined;
    const picks = [...title.querySelectorAll('.tsh-line')]
      .map((line) => {
        const words = line.querySelectorAll('.tsh-word');
        return words[words.length - 1]?.querySelector('[data-l]');
      })
      .filter(Boolean)
      .slice(0, 3);
    const timers = picks.map((el, i) => setTimeout(() => { if (!touched.current) popAt(el); }, DEMO_START + i * DEMO_EACH));
    timers.push(setTimeout(() => { if (!touched.current) setSticker(null); }, DEMO_START + picks.length * DEMO_EACH));
    return () => timers.forEach(clearTimeout);
  }, [popAt]);

  // Tapping anywhere else (or scrolling the hero away) clears the sticker.
  useEffect(() => {
    if (!sticker) return undefined;
    const off = (e) => { if (!titleRef.current?.contains(e.target)) setSticker(null); };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [sticker]);

  const s = sticker ? STICKERS[sticker.key] : null;

  return (
    <section id={id} className="tsh" ref={sectionRef} aria-labelledby={titleId}>
      <div className="tsh-rails" aria-hidden="true" />
      <div className="tsh-inner">
        {data.eyebrow && (
          <p className="tsh-eyebrow">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1l2.6 5.2 5.6-1.6-1.6 5.6L23 12l-4.4 1.8 1.6 5.6-5.6-1.6L12 23l-2.6-5.2-5.6 1.6 1.6-5.6L1 12l4.4-1.8-1.6-5.6 5.6 1.6Z" /></svg>
            {data.eyebrow}
          </p>
        )}
        <h1 className="tsh-title" id={titleId} ref={titleRef} onPointerOver={onOver} onPointerLeave={(e) => { if (e.pointerType !== 'touch') setSticker(null); }}>
          {lines.map((l, i) => <Line key={i} li={i} text={l.text} accent={l.accent} />)}
        </h1>
        {data.paragraph && <p className="tsh-lead">{data.paragraph}</p>}
        {(primary || secondary) && (
          <div className="tsh-actions">
            {primary && <SmartLink className="tsh-btn" to={primary.url}>{primary.label}<ArrowUpRight size={18} aria-hidden="true" /></SmartLink>}
            {secondary && <SmartLink className="tsh-link" to={secondary.url}>{secondary.label}</SmartLink>}
          </div>
        )}
        {data.note && <p className="tsh-note">{data.note}</p>}
        {stats.length > 0 && (
          <dl className="tsh-stats">
            {stats.map((st) => (
              <div key={st.label}>
                <dt><span>{st.label}</span> <span>{st.sub}</span></dt>
                <dd>{st.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {trust.length > 0 && (
          <ul className="tsh-trust">{trust.slice(0, 4).map((t, i) => <li key={i}>{t.title}</li>)}</ul>
        )}
      </div>

      {s ? (
        <div
          key={sticker.n}
          className={`tsh-sticker tsh-sticker--${s.style}`}
          style={{ left: sticker.x, top: sticker.y, width: sticker.w, '--tilt': `${sticker.tilt}deg` }}
          aria-hidden="true"
        >
          <div className="tsh-art">{s.art}</div>
          <span className="tsh-cap">{s.caption}</span>
        </div>
      ) : null}
    </section>
  );
}
