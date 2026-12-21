// Homepage hero: copy and CTAs on the left; on the right, a browser and a phone showing real
// websites we built (the portfolio projects), switching from one project to the next on their own.
// Everything shown comes from the CMS: the hero texts, and each project's name, category, tags,
// live link and first gallery screenshot. The phone screenshots are static files per project.
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Lock } from 'lucide-react';
import { SmartLink } from '../ui/SmartLink.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Picture } from '../ui/Picture.jsx';
import { useSite } from '../site.jsx';
import uzenguPhone from '../../assets/hero-phones/uzengu.webp';
import lernedePhone from '../../assets/hero-phones/lernede.webp';
import vekzorsPhone from '../../assets/hero-phones/vekzors.webp';
import './mockup-hero.css';

const PHONES = [
  [/uzengu/i, uzenguPhone],
  [/lernede/i, lernedePhone],
  [/vekzor/i, vekzorsPhone],
];
const phoneFor = (p) => PHONES.find(([re]) => re.test(p.slug) || re.test(p.name))?.[1] || null;
const hostOf = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return ''; } };
const SLIDE_MS = 5200;

// "Your Challenge. / Our Technology. / Your Success." with the accent line in blue.
function headlineLines(data) {
  const lines = String(data.titleLine || '').split(' / ').map((s) => s.trim()).filter(Boolean);
  const accent = String(data.titleAccent || '').trim();
  const out = lines.map((text) => ({ text, accent: !!accent && text === accent }));
  if (accent && !lines.includes(accent)) out.push({ text: accent, accent: true });
  return out;
}

function useHeroProjects() {
  const site = useSite();
  const list = (site.projects || [])
    .map((p) => ({ ...p, shot: p.slides?.[0] || (p.cover ? { media: p.cover, alt: p.coverAlt } : null), phone: phoneFor(p) }))
    .filter((p) => p.shot);
  return [...list.filter((p) => p.featured), ...list.filter((p) => !p.featured)].slice(0, 4);
}

function ProjectStage({ projects }) {
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(true);
  const [motion, setMotion] = useState(false);
  const ref = useRef(null);
  const count = projects.length;

  useEffect(() => {
    setMotion(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing = motion && visible && !held && count > 1;
  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => setAt((i) => (i + 1) % count), SLIDE_MS);
    return () => clearTimeout(t);
  }, [playing, at, count]);

  const p = projects[at];
  const host = hostOf(p.liveUrl);
  const hold = { onMouseEnter: () => setHeld(true), onMouseLeave: () => setHeld(false), onFocus: () => setHeld(true), onBlur: () => setHeld(false) };

  return (
    <div className="pmh-stage" ref={ref} {...hold}>
      <div className="pmh-glow" aria-hidden="true" />
      <div className="pmh-browser">
        <div className="pmh-chrome" aria-hidden="true">
          <span className="pmh-lights"><i /><i /><i /></span>
          <span className="pmh-url"><Lock size={11} strokeWidth={2.4} /><span key={p.id}>{host || p.slug}</span></span>
          <span className="pmh-live"><i />Live</span>
        </div>
        <SmartLink to={`/portfolio/${p.slug}`} className="pmh-screen" aria-label={`${p.name} case study`}>
          {projects.map((q, i) => (
            <Picture key={q.id} media={q.shot.media} alt={i === at ? q.shot.alt || `${q.name} website` : ''}
              className={`pmh-shot${i === at ? ' is-on' : ''}`} sizes="(min-width: 69rem) 46vw, 94vw" />
          ))}
        </SmartLink>
      </div>

      {p.phone ? (
        <div className="pmh-phone" aria-hidden="true">
          <span className="pmh-notch" />
          {projects.map((q, i) => (q.phone ? <img key={q.id} src={q.phone} alt="" width="420" height="909" loading="lazy" decoding="async" className={i === at ? 'is-on' : undefined} /> : null))}
        </div>
      ) : null}

      <SmartLink to={`/portfolio/${p.slug}`} className="pmh-card pmh-card--project" key={`c${p.id}`}>
        {p.category ? <span className="pmh-card-label">{p.category}</span> : null}
        <b>{p.name}</b>
        <span className="pmh-card-link">View case study <ArrowRight size={14} aria-hidden="true" /></span>
      </SmartLink>

      {p.tags?.length ? (
        <div className="pmh-card pmh-card--stack" key={`s${p.id}`}>
          <span className="pmh-card-label">Built with</span>
          <ul>{p.tags.slice(0, 4).map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      ) : null}

      {count > 1 ? (
        <div className="pmh-tabs" role="group" aria-label="Choose a project to preview">
          {projects.map((q, i) => (
            <button key={q.id} type="button" className={i === at ? 'is-on' : undefined} aria-pressed={i === at} onClick={() => setAt(i)}>
              <span>{q.name.replace(/\s+[-–—|·]\s+.*$/, '')}</span>
              {i === at && playing ? <i style={{ '--ms': `${SLIDE_MS}ms` }} key={`bar${at}`} /> : null}
            </button>
          ))}
          {host ? (
            <a className="pmh-visit" href={p.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${p.name} (opens in a new tab)`}>
              Visit site<ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function MockupHero({ id, data = {}, trust = [] }) {
  const projects = useHeroProjects();
  const lines = headlineLines(data);
  const primary = data.primaryCta?.label ? data.primaryCta : null;
  const secondary = data.secondaryCta?.label ? data.secondaryCta : null;
  const titleId = `${id || 'hero'}-title`;

  return (
    <section id={id} className={`pmh${projects.length ? '' : ' is-solo'}`} aria-labelledby={titleId}>
      <div className="pmh-grid" aria-hidden="true" />
      <div className="pmh-inner">
        <div className="pmh-copy">
          {data.eyebrow && <p className="pmh-eyebrow"><span aria-hidden="true" />{data.eyebrow}</p>}
          <h1 className="pmh-title" id={titleId}>{lines.map((l, i) => <span key={i} className={l.accent ? 'pmh-accent' : undefined}>{l.text}</span>)}</h1>
          {data.paragraph && <p className="pmh-lead">{data.paragraph}</p>}
          {(primary || secondary) && (
            <div className="pmh-actions">
              {primary && <SmartLink className="pmh-btn pmh-btn--primary" to={primary.url}>{primary.label}<ArrowRight size={18} aria-hidden="true" /></SmartLink>}
              {secondary && <SmartLink className="pmh-btn pmh-btn--ghost" to={secondary.url}>{secondary.label}</SmartLink>}
            </div>
          )}
          {data.note && <p className="pmh-note">{data.note}</p>}
          {trust.length > 0 && <ul className="pmh-trust">{trust.slice(0, 4).map((t, i) => <li key={i}><Icon name={t.icon} size={20} />{t.title}</li>)}</ul>}
        </div>
        {projects.length ? <ProjectStage projects={projects} /> : null}
      </div>
    </section>
  );
}
