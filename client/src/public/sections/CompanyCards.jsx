import { useEffect, useRef, useState } from 'react';
import { Check, Database, FileText, Globe, Package, ShieldCheck, Users, BarChart3 } from 'lucide-react';
import './company-cards.css';
import '../ui/service-photo-card.css';
import { CardGallery, sectionGallery } from '../ui/CardGallery.jsx';

// "Technology built around your business" cards: label, title, a small illustrative UI mock-up
// and a checklist. Layout adapted from the MotionFlow feature grid (21st.dev).
// The mock-ups are decoration only (aria-hidden) and show no figures or claims.

export function useInView(ref, { replay = true } = {}) {
  // static (SSR / no JS / reduced motion) → wait → play. With replay, the animation
  // resets once the block has fully left the screen, so it plays again on every visit.
  const [state, setState] = useState('static');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const box = el.getBoundingClientRect();
    const visibleNow = box.top < window.innerHeight * 0.8 && box.bottom > 0;
    setState(visibleNow ? 'play' : 'wait');
    const enter = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState('play');
          if (!replay) enter.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px -22% 0px' },
    );
    const leave = new IntersectionObserver(
      (entries) => { if (entries.every((e) => !e.isIntersecting)) setState('wait'); },
      { threshold: 0 },
    );
    enter.observe(el);
    if (replay) leave.observe(el);
    return () => { enter.disconnect(); leave.disconnect(); };
  }, [ref, replay]);
  return state;
}

function useCounter(active, to = 100, delay = 900, duration = 1500, replay = 0) {
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (active === 'wait') setValue(0);
    if (active !== 'play') return undefined;
    let raf = 0;
    const start = performance.now() + delay;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, now - start) / duration);
      setValue(Math.round((1 - (1 - p) ** 3) * to));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setValue(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, to, delay, duration, replay]);
  return value;
}

function WebsiteMock({ anim, replay }) {
  const percent = useCounter(anim, 100, replay ? 150 : 900, replay ? 1100 : 1500, replay);
  return (
    <div className="tcc-visual" aria-hidden="true">
      <div className="tcc-browser">
        <div className="tcc-browser-bar"><i /><i /><i /><span /></div>
        <div className="tcc-browser-hero"><b /><em /><em className="short" /></div>
        <div className="tcc-browser-boxes"><span /><span /><span /></div>
        <span className="tcc-cursor" />
      </div>
      <div className="tcc-progress">
        <div className="tcc-progress-info">
          <span>{percent < 100 ? 'Building your website' : 'Your website is live'}</span>
          <span className="tcc-progress-value">{percent}%</span>
        </div>
        <div className="tcc-progress-track">
          <div className="tcc-progress-fill" style={{ width: `${percent}%` }}><span className="tcc-progress-thumb" /></div>
        </div>
      </div>
    </div>
  );
}

function SystemsMock() {
  const steps = [
    [Package, 'New order'],
    [Database, 'Stock updated'],
    [FileText, 'Invoice sent'],
  ];
  return (
    <div className="tcc-visual tcc-stack" aria-hidden="true">
      <div className="tcc-pills">
        <span><Globe size={12} />Website</span>
        <span><Database size={12} />Database</span>
        <span><Users size={12} />CRM</span>
      </div>
      <div className="tcc-flow">
        <div className="tcc-flow-head">
          <span>Workflow automation</span>
          <span className="tcc-live"><i />Running</span>
        </div>
        <ol>
          {steps.map(([Icon, label], i) => (
            <li key={label} style={{ '--i': i }}>
              <span className="tcc-node"><Icon size={14} /></span>
              <span className="tcc-node-label">{label}</span>
              <Check className="tcc-node-check" size={14} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function ControlMock() {
  return (
    <div className="tcc-visual tcc-stack" aria-hidden="true">
      <div className="tcc-event tcc-left">
        <span className="tcc-event-icon tcc-ice"><ShieldCheck size={16} /></span>
        <span className="tcc-event-text"><b>Access roles set</b><small>Admin panel</small></span>
      </div>
      <div className="tcc-event tcc-main">
        <BarChart3 size={16} />
        <b>Live dashboard</b>
        <span className="tcc-mini-bars"><i /><i /><i /><i /></span>
      </div>
      <div className="tcc-event tcc-right">
        <span className="tcc-event-icon tcc-mint"><Database size={16} /></span>
        <span className="tcc-event-text"><b>Backup completed</b><small>Secure storage</small></span>
      </div>
    </div>
  );
}

const MOCKS = [WebsiteMock, SystemsMock, ControlMock];

export function CompanyCards({ points }) {
  const ref = useRef(null);
  const anim = useInView(ref);
  const [replays, setReplays] = useState({});
  // Hovering a card replays its little demo (the website build counts up again).
  const replay = (i) => setReplays((r) => ({ ...r, [i]: (r[i] || 0) + 1 }));
  return (
    <ul ref={ref} className={`tcc-grid tcc-co tcc-${anim}`}>
      {points.map((point, i) => {
        const Mock = MOCKS[i % MOCKS.length];
        const checks = String(point.checks || '').split('\n').map((c) => c.trim()).filter(Boolean);
        // A photo set for this card (see CardGallery) replaces the drawn demo and plays on hover.
        const photos = sectionGallery(point.title);
        if (photos) return (
          <li key={i} className="tgc-li" style={{ '--card': i }}>
            <div className="tgc tgc-static">
              <span className="tgc-media"><CardGallery images={photos} alt={point.title} host=".tgc" /></span>
              <span className="tgc-body">
                {point.label && <span className="tgc-kicker">{point.label}</span>}
                <h3 className="tgc-title">{point.title}</h3>
                {checks.length ? (
                  <ul className="tgc-checks">
                    {checks.map((c) => <li key={c}><Check size={15} aria-hidden="true" /><span>{c}</span></li>)}
                  </ul>
                ) : point.text && <span className="tgc-sum">{point.text}</span>}
              </span>
            </div>
          </li>
        );
        return (
          <li key={i} className="tcc-card" style={{ '--card': i }} onMouseEnter={() => replay(i)}>
            <div className="tcc-card-head">
              {point.label && <div className="tcc-label"><span>{point.label}</span></div>}
              {point.title && <h3>{point.title}</h3>}
            </div>
            <Mock anim={anim} replay={replays[i] || 0} />
            {checks.length ? (
              <ul className="tcc-checks">
                {checks.map((c) => (
                  <li key={c}><Check size={15} aria-hidden="true" /><span>{c}</span></li>
                ))}
              </ul>
            ) : (
              point.text && <p className="tcc-text">{point.text}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
