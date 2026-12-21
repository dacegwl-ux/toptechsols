import { useRef } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Picture } from '../ui/Picture.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { useInView } from './CompanyCards.jsx';
import './recent-projects.css';

/*
  "Our Recent Projects": every project side by side, one row on desktop. Each card is the site
  screenshot in a browser frame, with the project name, category and two links underneath.
*/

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
            const host = hostOf(p.liveUrl);
            return (
              <li key={p.id} className="rp2-card" style={{ '--i': i }}>
                <SmartLink to={`/portfolio/${p.slug}`} className="rp2-frame" aria-label={`${p.name} case study`}>
                  <span className="rp2-chrome" aria-hidden="true"><i /><i /><i /><span>{host || p.name}</span></span>
                  <span className="rp2-shot">
                    {p.cover ? <Picture media={p.cover} alt={p.coverAlt || `Preview of the ${p.name} website`} sizes="(min-width: 64rem) 31vw, (min-width: 40rem) 46vw, 92vw" /> : null}
                  </span>
                </SmartLink>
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
