import { useMemo, useState } from 'react';
import { AnimatePresence, LazyMotion, m, useReducedMotion } from 'motion/react';
import { loadMotionFeatures } from './loadMotion.js';
import { ArrowRight, ArrowUpRight, Layers } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Picture } from './Picture.jsx';
import { SmartLink } from './SmartLink.jsx';
import './portfolio.css';

/*
  "Our Work" page. Structure after 21st.dev's "Filterable Blog Index" (featured story above
  filter chips and a card grid) and "Portfolio Showcase Grid", restyled in the site's navy and
  blue. Framer Motion (motion/react) handles the entrance, the sliding filter pill and the
  layout animation when the filter changes. Nothing on the page lifts on hover: cards get the
  same flat outer ring as the homepage cards.
*/

const EASE = [0.22, 1, 0.36, 1];
const pad = (n) => String(n).padStart(2, '0');
const hostOf = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return ''; } };

// Filters come from the data: live sites, then the technologies used on two or more projects.
function buildFilters(projects) {
  const filters = [{ key: 'all', label: 'All work', test: () => true }];
  const live = projects.filter((p) => p.liveUrl).length;
  if (live && live < projects.length) filters.push({ key: 'live', label: 'Live websites', test: (p) => Boolean(p.liveUrl) });
  const counts = new Map();
  projects.forEach((p) => (p.tags || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
  [...counts.entries()]
    .filter(([, n]) => n >= 2 && n < projects.length)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 4)
    .forEach(([tag]) => filters.push({ key: `tag:${tag}`, label: tag, test: (p) => (p.tags || []).includes(tag) }));
  return filters.map((f) => ({ ...f, count: projects.filter(f.test).length }));
}

// Projects without a cover get a small coded page preview instead of an empty box.
const TONES = ['#1565c0', '#0d2946', '#0f766e', '#7c3aed', '#b45309'];
function CodedPreview({ project, index }) {
  const tone = TONES[index % TONES.length];
  const initials = project.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className="pw-coded" style={{ '--tone': tone }} aria-hidden="true">
      <div className="pw-coded-bar"><i /><i /><i /><span>{project.slug}.example</span></div>
      <div className="pw-coded-page">
        <div className="pw-coded-nav"><b>{initials}</b><span>{project.name}</span><em /><em /><em /></div>
        <div className="pw-coded-hero">
          <div>
            <small>{project.category || 'Website'}</small>
            <strong>{project.name}</strong>
            <p /><p className="short" />
            <span className="pw-coded-btn" />
          </div>
          <div className="pw-coded-art"><span /><span /><span /></div>
        </div>
        <div className="pw-coded-cards"><span /><span /><span /></div>
      </div>
    </div>
  );
}

function Stage({ project, index, priority = false, sizes }) {
  return (
    <div className="pw-stage">
      {project.cover ? (
        <Picture media={project.cover} alt={project.coverAlt || project.cover.alt || `Preview of the ${project.name} website`} priority={priority} sizes={sizes} imgClassName="pw-stage-img" />
      ) : (
        <CodedPreview project={project} index={index} />
      )}
      {project.liveUrl ? <span className="pw-live"><i aria-hidden="true" />Live</span> : null}
    </div>
  );
}

function Tags({ tags = [], max = 5 }) {
  if (!tags.length) return null;
  const shown = tags.slice(0, max);
  return (
    <ul className="pw-tags" aria-label="Built with">
      {shown.map((t) => <li key={t}>{t}</li>)}
      {tags.length > max ? <li className="more">+{tags.length - max}</li> : null}
    </ul>
  );
}

function LiveLink({ project }) {
  if (!project.liveUrl) return null;
  return (
    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="pw-livelink" aria-label={`Visit the live ${project.name} website (opens in a new tab)`}>
      {hostOf(project.liveUrl)}<ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}

function Spotlight({ project, number }) {
  return (
    <m.article
      className="pw-spot"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, ease: EASE }}
    >
      <Stage project={project} index={0} priority sizes="(min-width: 64rem) 46vw, 92vw" />
      <div className="pw-spot-body">
        <p className="pw-kicker"><span>Featured project</span><b>{pad(number)}</b></p>
        {project.category ? <p className="pw-cat">{project.category}</p> : null}
        <h2 className="pw-spot-title">
          <SmartLink to={`/portfolio/${project.slug}`} className="pw-cover-link">{project.name}</SmartLink>
        </h2>
        {project.summary ? <p className="pw-spot-text">{project.summary}</p> : null}
        <Tags tags={project.tags} max={6} />
        <div className="pw-spot-actions">
          <span className="btn btn-primary pw-fake-btn" aria-hidden="true">View case study <ArrowRight size={17} /></span>
          <LiveLink project={project} />
        </div>
      </div>
    </m.article>
  );
}

function ProjectCard({ project, number, index, reduce, ref }) {
  return (
    <m.li
      ref={ref}
      layout={!reduce}
      className="pw-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
      transition={{ duration: 0.55, ease: EASE, delay: reduce ? 0 : Math.min(index, 5) * 0.07, layout: { duration: 0.5, ease: EASE } }}
    >
      <Stage project={project} index={number} sizes="(min-width: 64rem) 40vw, (min-width: 40rem) 46vw, 92vw" />
      <div className="pw-card-body">
        <p className="pw-kicker"><span>{project.category || 'Project'}</span><b>{pad(number)}</b></p>
        <h3 className="pw-card-title">
          <SmartLink to={`/portfolio/${project.slug}`} className="pw-cover-link">{project.name}</SmartLink>
        </h3>
        {project.summary ? <p className="pw-card-text">{project.summary}</p> : null}
        <Tags tags={project.tags} max={4} />
        <div className="pw-card-foot">
          <span className="pw-more" aria-hidden="true">View case study <ArrowRight size={16} /></span>
          <LiveLink project={project} />
        </div>
      </div>
    </m.li>
  );
}

export function PortfolioShowcase({ id, projects, data = {} }) {
  const reduce = useReducedMotion();
  const filters = useMemo(() => buildFilters(projects), [projects]);
  const [active, setActive] = useState('all');
  const filter = filters.find((f) => f.key === active) || filters[0];
  const numbered = projects.map((p, i) => ({ p, n: i + 1 }));
  // The spotlight is the first featured project with a cover; it only stands apart under "All work".
  const spot = numbered.find(({ p }) => p.featured && p.cover) || numbered.find(({ p }) => p.cover) || null;
  const showSpot = active === 'all' && spot && projects.length > 2;
  const list = numbered.filter(({ p }) => filter.test(p) && !(showSpot && p.id === spot.p.id));

  return (
    <LazyMotion features={loadMotionFeatures}>
      <section id={id} className="pw" aria-label={data.heading || 'Projects'}>
        <div className="page-container">
          <div className="pw-head">
            <div>
              <p className="pw-eyebrow"><Layers size={15} aria-hidden="true" />{data.eyebrow || 'Case studies'}</p>
              <h2 className="pw-heading">{data.heading || 'Projects we have designed and built'}</h2>
              {data.intro ? <p className="pw-intro">{data.intro}</p> : null}
            </div>
          </div>

          {showSpot ? <Spotlight project={spot.p} number={spot.n} /> : null}

          {filters.length > 1 ? (
            <div className="pw-filters" role="toolbar" aria-label="Filter projects">
              {filters.map((f) => (
                <button key={f.key} type="button" className={`pw-chip${f.key === active ? ' is-on' : ''}`} aria-pressed={f.key === active} onClick={() => setActive(f.key)}>
                  {f.key === active ? <m.span layoutId="pw-chip-pill" className="pw-chip-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} /> : null}
                  <span className="pw-chip-label">{f.label}</span>
                  <small>{f.count}</small>
                </button>
              ))}
            </div>
          ) : null}

          <m.ul layout={!reduce} className="pw-grid">
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map(({ p, n }, i) => <ProjectCard key={p.id} project={p} number={n} index={i} reduce={reduce} />)}
            </AnimatePresence>
          </m.ul>
          {data.cta?.label && data.cta?.url ? (
            <p className="mt-10 text-center">
              <SmartLink to={data.cta.url} className="btn btn-outline">{data.cta.label}<ArrowRight size={18} aria-hidden="true" /></SmartLink>
            </p>
          ) : null}
        </div>
      </section>
    </LazyMotion>
  );
}

// Page-header visual for /portfolio: the project covers fanned out on a navy board, with counts from the data.
export function PortfolioHeroVisual() {
  const site = useSite();
  const reduce = useReducedMotion();
  const projects = site.projects || [];
  const covers = projects.filter((p) => p.cover).slice(0, 3);
  const poses = [
    { x: '-30%', r: -7, z: 1, d: 0.15 },
    { x: '30%', r: 7, z: 2, d: 0.3 },
    { x: '0%', r: 0, z: 3, d: 0.45 },
  ];
  return (
    <div className="pwh" aria-hidden="true">
      <div className="pwh-board">
        <div className="pwh-fan">
          {covers.map((p, i) => {
            const pose = poses[(i + (3 - covers.length)) % 3];
            return (
              <m.div
                key={p.id}
                className="pwh-shot"
                style={{ zIndex: pose.z }}
                initial={reduce ? false : { opacity: 0, y: 40, x: '0%', rotate: 0 }}
                animate={{ opacity: 1, y: 0, x: pose.x, rotate: pose.r }}
                transition={{ duration: 0.9, ease: EASE, delay: pose.d }}
              >
                <div className="pwh-shot-bar"><i /><i /><i /><span>{p.name}</span></div>
                <Picture media={p.cover} alt="" priority={i === covers.length - 1} sizes="(min-width: 64rem) 22vw, 60vw" imgClassName="pwh-shot-img" />
              </m.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Left side of the /portfolio header: the projects themselves as quick links, then the stack they share.
export function PortfolioHeroList() {
  const site = useSite();
  const reduce = useReducedMotion();
  const projects = (site.projects || []).slice(0, 4);
  if (!projects.length) return null;
  const counts = new Map();
  (site.projects || []).forEach((p) => (p.tags || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
  const stack = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 6).map(([t]) => t);
  const anim = (d) => (reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: EASE, delay: d } });
  return (
    <div className="pwl">
      <p className="pwl-title">Recent projects</p>
      <ul className="pwl-list">
        {projects.map((p, i) => (
          <m.li key={p.id} {...anim(0.5 + i * 0.08)}>
            <SmartLink to={`/portfolio/${p.slug}`} className="pwl-item">
              <span className="pwl-thumb">{p.cover ? <Picture media={p.cover} alt="" sizes="64px" imgClassName="pwl-img" /> : <b>{p.name.slice(0, 1)}</b>}</span>
              <span className="pwl-text"><strong>{p.name}</strong><small>{p.category || 'Website'}</small></span>
              {p.liveUrl ? <span className="pwl-live" title="Live website"><i />Live</span> : null}
              <ArrowRight size={16} className="pwl-arrow" aria-hidden="true" />
            </SmartLink>
          </m.li>
        ))}
      </ul>
      {stack.length ? (
        <m.p className="pwl-stack" {...anim(0.9)}><span>Built with</span>{stack.map((t) => <em key={t}>{t}</em>)}</m.p>
      ) : null}
    </div>
  );
}
