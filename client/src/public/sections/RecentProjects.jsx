import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Picture } from '../ui/Picture.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { useInView } from './CompanyCards.jsx';
import './recent-projects.css';

/*
  "Our Recent Projects": every project side by side, one row on desktop. Each card is the site
  screenshot in a browser frame, with the project name, category and two links underneath.
*/

const SLIDE_MS = 3800;

// The project's website screenshots, cross-fading on their own while the section is on screen.
// Hovering or focusing the card pauses it; the dots pick a screenshot. Each next screenshot is
// only added to the page just before it shows, so the first load stays light.
function ProjectSlides({ project, playing, offset }) {
  const slides = project.slides?.length ? project.slides : project.cover ? [{ media: project.cover, alt: project.coverAlt }] : [];
  const [idx, setIdx] = useState(0);
  const [seen, setSeen] = useState(0);
  const [held, setHeld] = useState(false);
  const count = slides.length;
  const run = playing && !held && count > 1;
  useEffect(() => {
    if (!run) return undefined;
    const first = setTimeout(() => {
      setIdx((i) => (i + 1) % count);
    }, SLIDE_MS + offset);
    return () => clearTimeout(first);
  }, [run, idx, count, offset]);
  useEffect(() => { setSeen((s) => Math.max(s, idx)); }, [idx]);
  const alt = (s, i) => s.alt || `${project.name} website screenshot ${i + 1}`;
  return (
    <div className="rp2-show" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
      <SmartLink to={`/portfolio/${project.slug}`} className="rp2-frame" aria-label={`${project.name} case study`}>
        <span className="rp2-chrome" aria-hidden="true"><i /><i /><i /><span>{hostOf(project.liveUrl) || project.name}</span></span>
        <span className="rp2-shot">
          {slides.map((s, i) => (i <= seen + 1 || i === idx ? (
            <Picture key={i} media={s.media} alt={i === idx ? alt(s, i) : ''} className={`rp2-slide${i === idx ? ' is-on' : ''}`} sizes="(min-width: 64rem) 31vw, (min-width: 40rem) 46vw, 92vw" />
          ) : null))}
        </span>
      </SmartLink>
      {count > 1 ? (
        <div className="rp2-dots" role="group" aria-label={`${project.name} screenshots`}>
          {slides.map((s, i) => (
            <button key={i} type="button" className={i === idx ? 'is-on' : undefined} aria-label={`Show screenshot ${i + 1} of ${count}`} aria-pressed={i === idx} onClick={() => setIdx(i)} style={i === idx && run ? { '--ms': `${SLIDE_MS + offset}ms` } : undefined} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

const hostOf = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return ''; } };

export function RecentProjects({ id, data = {}, projects = [] }) {
  const ref = useRef(null);
  const view = useInView(ref);
  if (!projects.length) return null;
  const heading = data.heading || 'Our Recent Projects';

  return (
    <section id={id} ref={ref} className={`rp2 is-${view}`} aria-label={heading}>
      <div className="page-container">
        <div className="rp2-head">
          <div>
            {data.eyebrow ? <p className="rp2-eyebrow">{data.eyebrow}</p> : null}
            <h2 className="rp2-heading">{heading}</h2>
            {data.intro ? <p className="rp2-intro">{data.intro}</p> : null}
          </div>
          {data.cta?.label && data.cta?.url ? (
            <SmartLink to={data.cta.url} className="rp2-all">{data.cta.label}<ArrowRight size={16} aria-hidden="true" /></SmartLink>
          ) : null}
        </div>

        <ul className="rp2-grid" style={{ '--n': Math.min(projects.length, 3) }}>
          {projects.map((p, i) => {
            return (
              <li key={p.id} className="rp2-card" style={{ '--i': i }}>
                <ProjectSlides project={p} playing={view === 'play'} offset={i * 700} />
                <div className="rp2-meta">
                  {p.category ? <span className="rp2-cat">{p.category}</span> : null}
                  <h3>{p.name}</h3>
                  <div className="rp2-actions">
                    <SmartLink to={`/portfolio/${p.slug}`} className="rp2-link">Case study<ArrowRight size={15} aria-hidden="true" /></SmartLink>
                    {p.liveUrl ? (
                      <a className="rp2-link rp2-link-live" href={p.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit the live ${p.name} website (opens in a new tab)`}>
                        Live site<ExternalLink size={14} aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
