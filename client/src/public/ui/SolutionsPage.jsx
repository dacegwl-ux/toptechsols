import { useMemo, useState } from 'react';
import { AnimatePresence, LazyMotion, domMax, m, useReducedMotion } from 'motion/react';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Icon } from './Icon.jsx';
import { Picture } from './Picture.jsx';
import { CardGallery, serviceGallery } from './CardGallery.jsx';
import { SmartLink } from './SmartLink.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import './portfolio.css';
import './solutions-page.css';

/*
  Solutions page. Header: the main services orbit a "your business" hub on the navy board.
  Catalogue: after 21st.dev's filterable feature/bento grids, restyled in the site theme:
  tabs built from the service structure in the admin (top-level services vs. a parent's
  sub-services), image cards, a sliding tab pill and layout animation when the tab changes.
*/

const EASE = [0.22, 1, 0.36, 1];
const pad = (n) => String(n).padStart(2, '0');

function usePublicServices() {
  const site = useSite();
  return (site.services || []).filter((s) => isPublicLink(site, `/services/${s.slug}`));
}

/* Header, left: the main services as quick links. */
export function SolutionsHeroLinks() {
  const services = usePublicServices().filter((s) => !s.parentServiceId).slice(0, 6);
  const reduce = useReducedMotion();
  if (!services.length) return null;
  return (
    <div className="sph">
      <p className="sph-title">Popular solutions</p>
      <ul className="sph-list">
        {services.map((s, i) => (
          <m.li key={s.id} {...(reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, ease: EASE, delay: 0.45 + i * 0.06 } })}>
            <SmartLink to={`/services/${s.slug}`} className="sph-link">
              <span className="sph-ic"><Icon name={s.icon} size={16} /></span>
              {s.title}
            </SmartLink>
          </m.li>
        ))}
      </ul>
    </div>
  );
}

/* Header, right: the hub and its orbit. */
export function SolutionsHeroVisual() {
  const site = useSite();
  const reduce = useReducedMotion();
  const nodes = usePublicServices().filter((s) => !s.parentServiceId).slice(0, 6);
  const n = nodes.length || 1;
  return (
    <div className="sov" aria-hidden="true">
      <div className="sov-board">
        <div className="sov-ring r1" /><div className="sov-ring r2" />
        <svg className="sov-lines" viewBox="-50 -50 100 100" preserveAspectRatio="none">
          {nodes.map((s, i) => {
            const a = (i / n) * Math.PI * 2 - Math.PI / 2;
            return <line key={s.id} x1="0" y1="0" x2={Math.cos(a) * 31} y2={Math.sin(a) * 37} style={{ '--d': `${i * 0.35}s` }} />;
          })}
        </svg>
        <m.div className="sov-hub" {...(reduce ? {} : { initial: { opacity: 0, scale: 0.7 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.8, ease: EASE, delay: 0.15 } })}>
          <span className="sov-hub-mark">{(site.brand?.name || 'TTS').replace(/[^A-Z]/g, '').slice(0, 3) || 'TTS'}</span>
          <strong>Your business</strong>
          <small>One team, end to end</small>
        </m.div>
        {nodes.map((s, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2;
          return (
            <m.div
              key={s.id}
              className="sov-node"
              style={{ left: `${50 + Math.cos(a) * 31}%`, top: `${50 + Math.sin(a) * 37}%` }}
              {...(reduce ? {} : { initial: { opacity: 0, scale: 0.6 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.6, ease: EASE, delay: 0.4 + i * 0.1 } })}
            >
              <span><Icon name={s.icon} size={18} /></span>
              <em>{s.title}</em>
            </m.div>
          );
        })}
      </div>
    </div>
  );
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

function ServiceCard({ service, number, parent, index, reduce, ref }) {
  const photos = serviceGallery(service.slug);
  return (
    <m.li
      ref={ref}
      layout={!reduce}
      className="spc"
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
      transition={{ duration: 0.5, ease: EASE, delay: reduce ? 0 : Math.min(index, 8) * 0.05, layout: { duration: 0.45, ease: EASE } }}
    >
      <div className={`spc-media${photos ? ' is-square' : ''}`}>
        {photos ? <CardGallery images={photos} alt={service.title} host=".spc" /> : service.image ? <Picture media={service.image} alt={service.imageAlt || ''} sizes="(min-width: 64rem) 28vw, (min-width: 40rem) 45vw, 92vw" imgClassName="spc-img" /> : <div className="spc-fallback"><Icon name={service.icon} size={40} /></div>}
        <span className="spc-num">{pad(number)}</span>
      </div>
      <div className="spc-body">
        <div className="spc-top">
          <span className="spc-ic"><Icon name={service.icon} size={18} /></span>
          {parent ? <span className="spc-parent">{parent.title}</span> : null}
        </div>
        <h3 className="spc-title"><SmartLink to={`/services/${service.slug}`} className="spc-link">{service.title}</SmartLink></h3>
        {service.summary ? <p className="spc-text">{service.summary}</p> : null}
        <span className="spc-more" aria-hidden="true">Explore solution <ArrowRight size={16} /></span>
      </div>
    </m.li>
  );
}

export function SolutionsCatalog({ id, data = {} }) {
  const site = useSite();
  const reduce = useReducedMotion();
  const services = usePublicServices();
  const groups = useMemo(() => groupsOf(services), [services]);
  const [active, setActive] = useState('all');
  if (!services.length) return null;
  const group = groups.find((g) => g.key === active) || groups[0];
  const byId = new Map(services.map((s) => [String(s.id), s]));
  const numbered = services.map((s, i) => ({ s, n: i + 1 }));
  const list = numbered.filter(({ s }) => group.test(s));
  const canQuote = isPublicLink(site, '/contact');
  return (
    <LazyMotion features={domMax}>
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
              {list.map(({ s, n }, i) => (
                <ServiceCard key={s.id} service={s} number={n} index={i} reduce={reduce} parent={s.parentServiceId ? byId.get(String(s.parentServiceId)) : null} />
              ))}
            </AnimatePresence>
            {canQuote ? (
              <m.li layout={!reduce} className="spc spc-help" key="help">
                <div className="spc-body">
                  <span className="spc-ic"><Icon name="messages" size={18} /></span>
                  <h3 className="spc-title"><SmartLink to="/contact" className="spc-link">Not sure what you need?</SmartLink></h3>
                  <p className="spc-text">Tell us about your goals and we will suggest the right mix of solutions.</p>
                  <span className="spc-more" aria-hidden="true">Get a custom quote <ArrowRight size={16} /></span>
                </div>
              </m.li>
            ) : null}
          </m.ul>
        </div>
      </section>
    </LazyMotion>
  );
}
