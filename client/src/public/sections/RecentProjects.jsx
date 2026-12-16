import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Picture } from '../ui/Picture.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import './recent-projects.css';

/*
  "Our Recent Projects" — a sticky stage adapted from the 21st.dev stone-house scroll hero
  ("The residence" block). While the section scrolls, each project cover rises into the frame
  from below over the one before it (which steps up and darkens), and the index beside it lights
  the project in view. Transforms and opacity only; reduced motion gets a plain grid of stills.
*/

const SOFT = [0.22, 1, 0.36, 1];
const SEQUENCE = { exit: {}, shown: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } } };
const PIECE = { exit: { opacity: 0, y: 18 }, shown: { opacity: 1, y: 0, transition: { duration: 0.9, ease: SOFT } } };

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const gentle = (t) => t * t * (3 - 2 * t);
/** How far card `i` has risen into the frame (0–1); each whole step of `s` is one card. */
const risen = (s, i) => (i <= 0 ? 1 : gentle(clamp((s - (i - 1) - 0.22) / 0.6)));
const pad = (n) => String(n).padStart(2, '0');

function Sheet({ step, i, count, project }) {
  const last = i === count - 1;
  const y = useTransform(step, (s) => `${((1 - risen(s, i)) * 100 - (last ? 0 : risen(s, i + 1) * 14)).toFixed(3)}%`);
  const inner = useTransform(step, (s) => `${(-(1 - risen(s, i)) * 68).toFixed(3)}%`);
  const scale = useTransform(step, (s) => 1.1 - 0.1 * risen(s, i));
  const shade = useTransform(step, (s) => (last ? 0 : risen(s, i + 1) * 0.55));
  return (
    <motion.div className="rp-sheet" style={{ y, zIndex: i }}>
      <motion.div className="rp-sheet-img" style={{ y: inner, scale }}>
        <Picture media={project.cover} alt={project.coverAlt || `Preview of the ${project.name} website`} sizes="(min-width: 56.25rem) 60vw, 92vw" priority={false} />
      </motion.div>
      <motion.span className="rp-shade" style={{ opacity: shade }} aria-hidden="true" />
    </motion.div>
  );
}

function Index({ projects, active, data, setActive }) {
  const current = projects[active];
  return (
    <motion.div className="rp-index" variants={SEQUENCE} initial="exit" whileInView="shown" viewport={{ once: true, margin: '0px 0px -20% 0px' }}>
      {data.eyebrow ? <motion.span className="rp-small" variants={PIECE}>{data.eyebrow}</motion.span> : null}
      <motion.h2 className="rp-heading" variants={PIECE}>{data.heading || 'Our Recent Projects'}</motion.h2>
      <motion.ol className="rp-names" variants={SEQUENCE}>
        {projects.map((p, i) => (
          <motion.li key={p.id} className="rp-name" data-on={active === i} aria-current={active === i ? 'step' : undefined} variants={PIECE}>
            <small>{pad(i + 1)}</small>
            <button type="button" onClick={() => setActive(i)}>{p.name}</button>
          </motion.li>
        ))}
      </motion.ol>
      <motion.div className="rp-description" variants={PIECE} aria-live="polite">
        {projects.map((p, i) => (
          <div key={p.id} data-on={active === i} aria-hidden={active !== i}>
            {p.category ? <span className="rp-category">{p.category}</span> : null}
            <p>{p.summary}</p>
          </div>
        ))}
      </motion.div>
      <motion.div className="rp-actions" variants={PIECE}>
        <SmartLink to={`/portfolio/${current.slug}`} className="rp-request">
          <span className="rp-request-word"><span>View case study</span><span aria-hidden="true">View case study</span></span>
          <ArrowRight size={16} strokeWidth={1.8} aria-hidden="true" />
        </SmartLink>
        {current.liveUrl ? (
          <a className="rp-live" href={current.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit the live ${current.name} website (opens in a new tab)`}>
            <ExternalLink size={16} aria-hidden="true" /> Live site
          </a>
        ) : null}
        {data.cta?.label && data.cta?.url ? (
          <SmartLink to={data.cta.url} className="rp-all">{data.cta.label}<ArrowRight size={15} aria-hidden="true" /></SmartLink>
        ) : null}
      </motion.div>
    </motion.div>
  );
}

function Stage({ id, projects, data }) {
  const segment = useRef(null);
  const [top, setTop] = useState(0);
  useEffect(() => {
    const measure = () => setTop(Math.round(document.querySelector('.site-header')?.getBoundingClientRect().height || 0));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const { scrollYProgress: run } = useScroll({ target: segment, offset: [`start ${top}px`, 'end end'] });
  const { scrollYProgress: arrival } = useScroll({ target: segment, offset: ['start end', `start ${top}px`] });
  const soft = useSpring(run, { stiffness: 170, damping: 32, mass: 0.4, restDelta: 0.0004 });
  const step = useTransform(soft, (v) => v * (projects.length - 1));
  const size = useTransform(arrival, [0, 1], [0.9, 1]);
  const [active, setActive] = useState(0);
  useMotionValueEvent(step, 'change', (s) => {
    const n = Math.min(projects.length - 1, Math.max(0, Math.floor(s + 0.48)));
    setActive((old) => (old === n ? old : n));
  });
  // Clicking a name scrolls the page to the point where that card is in the frame.
  const jump = (i) => {
    const el = segment.current;
    if (!el) return;
    const start = el.getBoundingClientRect().top + window.scrollY - top;
    const range = el.offsetHeight - (window.innerHeight - top);
    window.scrollTo({ top: start + (range * i) / Math.max(1, projects.length - 1), behavior: 'smooth' });
  };

  return (
    <section id={id} className="rp" aria-label={data.heading || 'Our Recent Projects'} style={{ '--rp-top': `${top}px`, '--rp-count': projects.length }} ref={segment}>
      <div className="rp-stage">
        <motion.div className="rp-pane" style={{ scale: size }}>
          {projects.map((p, i) => <Sheet key={p.id} step={step} i={i} count={projects.length} project={p} />)}
          <span className="rp-counter" aria-hidden="true">{pad(active + 1)} / {pad(projects.length)}</span>
        </motion.div>
        <Index projects={projects} active={active} data={data} setActive={jump} />
      </div>
    </section>
  );
}

function Stills({ id, projects, data }) {
  return (
    <section id={id} className="rp rp-calm" aria-label={data.heading || 'Our Recent Projects'}>
      <div className="rp-calm-head">
        {data.eyebrow ? <span className="rp-small">{data.eyebrow}</span> : null}
        <h2 className="rp-heading">{data.heading || 'Our Recent Projects'}</h2>
      </div>
      <div className="rp-stills">
        {projects.map((p) => (
          <figure key={p.id}>
            <SmartLink to={`/portfolio/${p.slug}`}><Picture media={p.cover} alt={p.coverAlt || `Preview of the ${p.name} website`} sizes="(min-width: 56.25rem) 46vw, 92vw" /></SmartLink>
            <figcaption><b>{p.name}</b>{p.category ? <span className="rp-category">{p.category}</span> : null}<p>{p.summary}</p></figcaption>
          </figure>
        ))}
      </div>
      {data.cta?.label && data.cta?.url ? <p className="rp-calm-cta"><SmartLink to={data.cta.url} className="rp-request">{data.cta.label}<ArrowRight size={16} aria-hidden="true" /></SmartLink></p> : null}
    </section>
  );
}

export function RecentProjects({ id, data = {}, projects = [] }) {
  const calm = useReducedMotion() ?? false;
  if (!projects.length) return null;
  return calm || projects.length < 2 ? <Stills id={id} projects={projects} data={data} /> : <Stage id={id} projects={projects} data={data} />;
}
