import { useMemo, useState } from 'react';
import { AnimatePresence, LazyMotion, m, useReducedMotion } from 'motion/react';
import { loadMotionFeatures } from './loadMotion.js';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Icon } from './Icon.jsx';
import { Picture } from './Picture.jsx';
import { CardGallery, serviceGallery } from './CardGallery.jsx';
import './service-photo-card.css';
import { SmartLink } from './SmartLink.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import './portfolio.css';
import './solutions-page.css';

/*
  Solutions page catalogue: after 21st.dev's filterable feature/bento grids, restyled in the site theme:
  tabs built from the service structure in the admin (top-level services vs. a parent's
  sub-services), image cards, a sliding tab pill and layout animation when the tab changes.
*/

const EASE = [0.22, 1, 0.36, 1];

function usePublicServices() {
  const site = useSite();
  return (site.services || []).filter((s) => isPublicLink(site, `/services/${s.slug}`));
}

function groupsOf(services) {
  const byId = new Map(services.map((s) => [String(s.id), s]));
  const parents = new Set(services.filter((s) => s.parentServiceId).map((s) => String(s.parentServiceId)));
  const groups = [{ key: 'all', label: 'All solutions', test: () => true }];
  const core = (s) => !s.parentServiceId && !parents.has(String(s.id));
  if (parents.size && services.some(core)) groups.push({ key: 'core', label: 'Development & web', test: core });
  parents.forEach((pid) => {
    const p = byId.get(pid);
    if (p) groups.push({ key: `p${pid}`, label: p.title, test: (s) => String(s.id) === pid || String(s.parentServiceId) === pid });
  });
  return groups.map((g) => ({ ...g, count: services.filter(g.test).length }));
}

function ServiceCard({ service, parent, index, reduce, ref }) {
  const photos = serviceGallery(service.slug);
  return (
    <m.li
      ref={ref}
      layout={!reduce}
      className="spc tgc-li"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
      transition={{ duration: 0.5, ease: EASE, delay: reduce ? 0 : Math.min(index, 8) * 0.05, layout: { duration: 0.45, ease: EASE } }}
    >
      <SmartLink to={`/services/${service.slug}`} className="tgc">
        <span className="tgc-media">{photos ? <CardGallery images={photos} alt={service.title} host=".tgc" /> : service.image ? <Picture media={service.image} alt={service.imageAlt || ''} sizes="(min-width: 64rem) 28vw, (min-width: 40rem) 45vw, 92vw" imgClassName="spc-img" /> : <span className="spc-fallback"><Icon name={service.icon} size={40} /></span>}</span>
        <span className="tgc-body">
          {parent ? <span className="tgc-kicker">{parent.title}</span> : null}
          <h3 className="tgc-title">{service.title}</h3>
          {service.summary ? <span className="tgc-sum">{service.summary}</span> : null}
          <span className="tgc-foot"><span className="tgc-price">Explore solution</span><ArrowRight size={18} aria-hidden="true" /></span>
        </span>
      </SmartLink>
    </m.li>
  );
}

export function SolutionsCatalog({ id, data = {} }) {
  const reduce = useReducedMotion();
  const services = usePublicServices();
  const groups = useMemo(() => groupsOf(services), [services]);
  const [active, setActive] = useState('all');
  if (!services.length) return null;
  const group = groups.find((g) => g.key === active) || groups[0];
  const byId = new Map(services.map((s) => [String(s.id), s]));
  const list = services.filter((s) => group.test(s));
  return (
    <LazyMotion features={loadMotionFeatures}>
      <section id={id} className="spg" aria-label={data.heading || 'Explore all solutions'}>
        <div className="page-container">
          <div className="spg-head">
            <div>
              <p className="spg-eyebrow"><LayoutGrid size={15} aria-hidden="true" />{data.eyebrow || 'Solutions'}</p>
              <h2 className="spg-heading">{data.heading || 'Explore all solutions'}</h2>
              {data.intro ? <p className="spg-intro">{data.intro}</p> : null}
            </div>
            {groups.length > 1 ? (
              <div className="pw-filters spg-tabs" role="toolbar" aria-label="Filter solutions">
                {groups.map((g) => (
                  <button key={g.key} type="button" className={`pw-chip${g.key === active ? ' is-on' : ''}`} aria-pressed={g.key === active} onClick={() => setActive(g.key)}>
                    {g.key === active ? <m.span layoutId="spg-pill" className="pw-chip-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} /> : null}
                    <span className="pw-chip-label">{g.label}</span>
                    <small>{g.count}</small>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <m.ul layout={!reduce} className="spg-grid">
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((s, i) => (
                <ServiceCard key={s.id} service={s} index={i} reduce={reduce} parent={s.parentServiceId ? byId.get(String(s.parentServiceId)) : null} />
              ))}
            </AnimatePresence>
          </m.ul>
        </div>
      </section>
    </LazyMotion>
  );
}
