import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Picture } from '../ui/Picture.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { useInView } from './CompanyCards.jsx';
import './recent-projects.css';

/*
  "Our Recent Projects" — a case-study switcher, after Statsig's customer-stories section on
  21st.dev: project tabs with a progress line, the story in a navy panel on the left and the
  site screenshot in a browser frame on the right. Tabs advance on their own while the section
  is on screen (paused on hover or focus, and off for reduced motion).
*/

const CYCLE_MS = 6500;
const pad = (n) => String(n).padStart(2, '0');
const hostOf = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return ''; } };

export function RecentProjects({ id, data = {}, projects = [] }) {
  const ref = useRef(null);
  const view = useInView(ref);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [calm, setCalm] = useState(false);
  useEffect(() => { setCalm(Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)); }, []);
  const running = view === 'play' && !paused && !calm && projects.length > 1;
  useEffect(() => {
    if (!running) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % projects.length), CYCLE_MS);
    return () => clearTimeout(t);
  }, [running, active, projects.length]);
  if (!projects.length) return null;
  const current = projects[Math.min(active, projects.length - 1)];
  const host = hostOf(current.liveUrl);
  const heading = data.heading || 'Our Recent Projects';

  return (
    <section id={id} ref={ref} className={`rp2 is-${view}`} aria-label={heading}>
      <div className="page-container">
        <div className="rp2-head">
          <div>
            {data.eyebrow ? <p className="rp2-eyebrow">{data.eyebrow}</p> : null}
            <h2 className="rp2-heading">{heading}</h2>
          </div>
          {data.cta?.label && data.cta?.url ? (
            <SmartLink to={data.cta.url} className="rp2-all">{data.cta.label}<ArrowRight size={16} aria-hidden="true" /></SmartLink>
          ) : null}
        </div>

        <div className="rp2-body" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
          {projects.length > 1 ? (
            <div className="rp2-tabs" role="tablist" aria-label="Projects">
              {projects.map((p, i) => (
                <button key={p.id} type="button" role="tab" aria-selected={i === active} aria-controls={`${id}-panel`} className={`rp2-tab${i === active ? ' is-on' : ''}`} onClick={() => setActive(i)}>
                  <small>{pad(i + 1)}</small>
                  <span>{p.name}</span>
                  <i className="rp2-tab-line" aria-hidden="true">{i === active && running ? <b key={`p-${active}`} style={{ '--ms': `${CYCLE_MS}ms` }} /> : null}</i>
                </button>
              ))}
            </div>
          ) : null}

          <div className="rp2-show" id={`${id}-panel`} role="tabpanel">
            <div className="rp2-story" key={`s-${active}`}>
              {current.category ? <span className="rp2-cat"><i aria-hidden="true" />{current.category}</span> : null}
              <h3>{current.name}</h3>
              {current.summary ? <p>{current.summary}</p> : null}
              <div className="rp2-actions">
                <SmartLink to={`/portfolio/${current.slug}`} className="rp2-btn">View case study<ArrowRight size={16} aria-hidden="true" /></SmartLink>
                {current.liveUrl ? (
                  <a className="rp2-btn rp2-btn-ghost" href={current.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit the live ${current.name} website (opens in a new tab)`}>
                    <ExternalLink size={15} aria-hidden="true" />Live site
                  </a>
                ) : null}
              </div>
              <span className="rp2-count" aria-hidden="true"><b>{pad(active + 1)}</b> / {pad(projects.length)}</span>
            </div>
            <figure className="rp2-frame">
              <div className="rp2-chrome" aria-hidden="true"><i /><i /><i /><span>{host || current.name}</span></div>
              <div className="rp2-shots">
                {projects.map((p, i) => (
                  <div key={p.id} className={`rp2-shot${i === active ? ' is-on' : ''}`} aria-hidden={i !== active}>
                    {p.cover ? <Picture media={p.cover} alt={i === active ? (p.coverAlt || `Preview of the ${p.name} website`) : ''} sizes="(min-width: 64rem) 58vw, 92vw" /> : null}
                  </div>
                ))}
              </div>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
