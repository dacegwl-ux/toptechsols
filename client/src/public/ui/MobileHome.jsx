import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Clock } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Icon } from './Icon.jsx';
import { CardGallery, challengeGallery, industryGallery, sectionGallery, serviceGallery } from './CardGallery.jsx';
import { challengeSymbol } from './CardSymbol.jsx';
import { Picture } from './Picture.jsx';
import { SmartLink } from './SmartLink.jsx';
import { ToolLogo } from './BrandLogo.jsx';
import { ArticleCover } from './BlogPage.jsx';
import { PageFlip, Paged } from './MobileSlides.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import './mobile-home.css';

/*
  Phone versions of the homepage sections (shown below 48rem, where the desktop versions of
  these sections are hidden). HomePreview places each one exactly where its desktop section
  is, so phones and desktops share the same order. Sections without a phone version here
  (free ways to start, packages, quote, FAQ, closing call to action) use the desktop block on
  both. Every heading has its description underneath, taken from the CMS section.
*/

const TOOL_GROUPS = [
  ['Frontend', ['react', 'nextjs', 'javascript', 'typescript', 'html5', 'css', 'tailwindcss', 'reactrouter', 'threejs', 'vite']],
  ['Backend', ['nodejs', 'express', 'python', 'prisma']],
  ['Databases', ['mariadb', 'mysql', 'mongodb', 'postgresql']],
  ['Tools & hosting', ['github', 'git', 'hostinger', 'searchconsole', 'docker', 'aws']],
];

function Head({ title, intro, dark = false }) {
  return (
    <div className={`mh-head${dark ? ' is-dark' : ''}`}>
      <h2 className="mh-title">{title}</h2>
      {intro ? <p className="mh-intro-text">{intro}</p> : null}
    </div>
  );
}

function ToolMark({ tool, size = 28 }) {
  return tool.logo ? <img src={tool.logo.thumbUrl} alt="" width={size} height={size} loading="lazy" decoding="async" /> : <ToolLogo logoKey={tool.logoKey} size={size} />;
}

/*
  Advances an index every `delay` ms while the block is on screen. It stops for good once the
  visitor touches or taps it, pauses while off screen or the tab is hidden, and never runs for
  visitors who ask for reduced motion.
*/
function useAutoplay(ref, count, delay, onTick) {
  const [stopped, setStopped] = useState(false);
  const tick = useRef(onTick);
  useEffect(() => { tick.current = onTick; });
  useEffect(() => {
    const el = ref.current;
    if (!el || stopped || count < 2) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let visible = false;
    let timer = 0;
    const run = () => {
      window.clearInterval(timer);
      if (visible && !document.hidden) timer = window.setInterval(() => tick.current(), delay);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.35 });
    io.observe(el);
    document.addEventListener('visibilitychange', run);
    const stop = () => setStopped(true);
    el.addEventListener('pointerdown', stop);
    el.addEventListener('keydown', stop);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      document.removeEventListener('visibilitychange', run);
      el.removeEventListener('pointerdown', stop);
      el.removeEventListener('keydown', stop);
    };
  }, [ref, count, delay, stopped]);
}

// A small photo card used three to a row (services, challenges, process steps).
function MiniCard({ to, photos, icon, title, host = '.mh-mini', badge }) {
  const inner = (
    <>
      {photos ? <CardGallery images={photos} alt={title} host={host} /> : <span className="mh-mini-ic"><Icon name={icon} size={24} /></span>}
      {badge ? <span className="mh-mini-badge">{badge}</span> : null}
      <span className="mh-mini-title">{title}</span>
    </>
  );
  return to ? <SmartLink to={to} className="mh-mini">{inner}</SmartLink> : <div className="mh-mini">{inner}</div>;
}

export function MobileExperts() {
  const { tools = [] } = useSite();
  if (!tools.length) return null;
  const row = [...tools, ...tools];
  return (
    <section className="mh-experts" aria-label="Technologies we work with">
      <p className="mh-experts-label"><span>Experts in</span></p>
      <div className="mh-marquee">
        <ul>
          {row.map((t, i) => (
            <li key={`${t.id}-${i}`} aria-hidden={i >= tools.length ? 'true' : undefined}>
              <ToolMark tool={t} size={22} /><span>{t.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Challenges({ data }) {
  const site = useSite();
  const items = (data?.items || []).filter((it) => it.title && isPublicLink(site, it.url));
  if (!items.length) return null;
  return (
    <section className="mh-sec">
      <Head title={data.heading || 'What’s holding your business back?'} intro={data.intro} />
      <Paged label="Business challenges">
        {items.map((it) => <MiniCard key={it.title + it.url} to={it.url} photos={challengeGallery(challengeSymbol(it))} icon={it.icon} title={it.title} />)}
      </Paged>
    </section>
  );
}

function Solutions({ data }) {
  const site = useSite();
  const top = (site.services || []).filter((s) => !s.parentServiceId && isPublicLink(site, `/services/${s.slug}`));
  if (!top.length) return null;
  return (
    <section className="mh-sec mh-solutions">
      <Head title={data?.heading || 'Our Services'} intro={data?.intro} />
      <Paged label="Services">
        {top.map((s) => <MiniCard key={s.id} to={`/services/${s.slug}`} photos={serviceGallery(s.slug)} icon={s.icon} title={s.title} />)}
      </Paged>
      <p className="mh-more"><SmartLink to="/solutions" className="mh-btn is-outline">View all services <ArrowRight size={16} aria-hidden="true" /></SmartLink></p>
    </section>
  );
}

function Industries({ data }) {
  const site = useSite();
  const items = (data?.items || []).filter((it) => it.title && (!it.url || isPublicLink(site, it.url)));
  if (!items.length) return null;
  return (
    <section className="mh-sec mh-industries">
      <Head title={data.heading || 'Industries We Serve'} intro={data.intro} />
      <ul className="mh-wall">
        {items.map((it) => {
          const photos = industryGallery(it.title);
          const own = !photos && it.image?.media ? <span className="mh-wall-photo"><Picture media={it.image.media} alt={it.image.alt || ''} sizes="45vw" imgClassName="mh-wall-img" /></span> : null;
          const inner = photos ? <><span className="mh-wall-photo"><CardGallery images={photos} alt={it.title} host=".mh-wall-tile" /></span><strong>{it.title}</strong></> : own ? <>{own}<strong>{it.title}</strong></> : <><span className="mh-wall-ic"><Icon name={it.icon} size={22} /></span><strong>{it.title}</strong></>;
          return <li key={it.title}>{it.url ? <SmartLink to={it.url} className="mh-wall-tile">{inner}</SmartLink> : <span className="mh-wall-tile">{inner}</span>}</li>;
        })}
      </ul>
    </section>
  );
}

// A project's website screenshots, cross-fading while its card is the one on screen.
function CaseSlides({ project, active }) {
  const slides = project.slides;
  const [idx, setIdx] = useState(0);
  const [seen, setSeen] = useState(0);
  useEffect(() => {
    if (!active || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setInterval(() => setIdx((i) => { const n = (i + 1) % slides.length; setSeen((v) => Math.max(v, n)); return n; }), 2600);
    return () => clearInterval(t);
  }, [active, slides.length]);
  return (
    <div className="mh-case-media mh-case-slides">
      {slides.map((s, i) => (i <= seen + 1 ? <Picture key={i} media={s.media} alt={i === idx ? s.alt || `${project.name} website screenshot ${i + 1}` : ''} sizes="92vw" className={i === idx ? 'is-on' : undefined} /> : null))}
    </div>
  );
}

function CaseStudy({ data }) {
  const site = useSite();
  const projects = site.projects || [];
  const list = [...projects.filter((p) => p.featured && p.cover), ...projects.filter((p) => !(p.featured && p.cover))];
  const box = useRef(null);
  const [at, setAt] = useState(0);
  useAutoplay(box, list.length, 6000, () => setAt((i) => (i + 1) % list.length));
  if (!list.length) return null;
  return (
    <section className="mh-sec mh-case" ref={box}>
      <Head title={data?.heading || 'Our Recent Projects'} intro={data?.intro} dark />
      <PageFlip at={at} onChange={setAt} label="Projects" dark>
        {list.map((p, pi) => (
          <article key={p.id} className="mh-case-card">
            {p.slides?.length > 1 ? <CaseSlides project={p} active={pi === at} /> : <div className="mh-case-media">
              {p.cover ? <Picture media={p.cover} alt={p.coverAlt || `Preview of the ${p.name} website`} sizes="92vw" imgClassName="mh-case-img" /> : <span className="mh-case-initial">{p.name.slice(0, 1)}</span>}
            </div>}
            <div className="mh-case-body">
              <h3>{p.name}</h3>
              {p.category ? <p className="mh-case-cat">{p.category}</p> : null}
              {p.tags?.length ? <ul className="mh-case-tags">{p.tags.slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ul> : null}
              {p.summary ? <p className="mh-case-text">{p.summary}</p> : null}
              <div className="mh-case-actions">
                <SmartLink to={`/portfolio/${p.slug}`} className="mh-btn is-light">View case study <ArrowRight size={15} aria-hidden="true" /></SmartLink>
                {p.liveUrl ? <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="mh-btn is-ghost">Launch website <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a> : null}
              </div>
            </div>
          </article>
        ))}
      </PageFlip>
      {isPublicLink(site, '/portfolio') ? <p className="mh-more"><SmartLink to={data?.cta?.url || '/portfolio'} className="mh-btn is-light-outline">{data?.cta?.label || 'View all work'} <ArrowRight size={16} aria-hidden="true" /></SmartLink></p> : null}
    </section>
  );
}

// Technology groups: swipe the logos (or tap a tab) to go Frontend → Backend → Databases → Tools.
function Expertise({ data }) {
  const site = useSite();
  const tools = site.tools || [];
  const groups = TOOL_GROUPS.map(([label, keys]) => [label, tools.filter((t) => keys.includes(t.logoKey))]).filter(([, list]) => list.length);
  const known = new Set(TOOL_GROUPS.flatMap(([, keys]) => keys));
  const rest = tools.filter((t) => !known.has(t.logoKey));
  if (rest.length) groups.push(['More', rest]);
  const [tab, setTab] = useState(0);
  const box = useRef(null);
  const strip = useRef(null);
  const show = (i) => {
    setTab(i);
    const btn = strip.current?.children[i];
    if (btn) strip.current.scrollTo({ left: btn.offsetLeft - strip.current.offsetLeft - 16, behavior: 'smooth' });
  };
  useAutoplay(box, groups.length, 3800, () => show((tab + 1) % groups.length));
  if (!groups.length) return null;
  return (
    <section className="mh-sec mh-expertise" ref={box}>
      <Head title={data?.heading || 'Our Technology Stack'} intro={data?.intro} dark />
      <div className="mh-tabs" role="tablist" aria-label="Technology groups" ref={strip}>
        {groups.map(([label], i) => (
          <button key={label} type="button" role="tab" aria-selected={i === tab} className={i === tab ? 'is-on' : ''} onClick={() => show(i)}>{label}</button>
        ))}
      </div>
      <Paged perPage={1} at={tab} onChange={show} pager={false} fit label="Technology groups" className="mh-groups">
        {groups.map(([label, list]) => (
          <ul key={label} className="mh-logos" aria-label={label}>
            {list.map((t) => <li key={t.id}><ToolMark tool={t} size={30} /><span>{t.label}</span></li>)}
          </ul>
        ))}
      </Paged>
      <p className="mh-swipe-hint" aria-hidden="true">Swipe for {groups[(tab + 1) % groups.length][0]} →</p>
      {isPublicLink(site, '/technology') ? <p className="mh-more"><SmartLink to="/technology" className="mh-btn is-light">View our expertise <ArrowRight size={16} aria-hidden="true" /></SmartLink></p> : null}
    </section>
  );
}

function Process({ data }) {
  const steps = (data?.steps || []).filter((s) => s.title);
  if (!steps.length) return null;
  return (
    <section className="mh-sec mh-process">
      <Head title={data.heading || 'Our Development Process'} intro={data.intro || 'How we take your project from the first conversation to launch and support, step by step.'} />
      <Paged label="Process steps">
        {steps.map((s, i) => (
          <div key={s.title} className="mh-mini mh-step">
            {s.image?.media ? <Picture media={s.image.media} alt="" sizes="32vw" imgClassName="mh-step-img" /> : <span className="mh-mini-ic"><Icon name={s.icon} size={24} /></span>}
            <span className="mh-mini-badge">{String(i + 1).padStart(2, '0')}</span>
            <span className="mh-mini-title">{s.title}</span>
            {s.text ? <span className="mh-step-text">{s.text}</span> : null}
          </div>
        ))}
      </Paged>
    </section>
  );
}

function About({ data }) {
  if (!data?.heading && !data?.body) return null;
  const cards = (data.points || []).filter((pt) => sectionGallery(pt.title));
  return (
    <section className="mh-sec mh-about">
      <Head title={data.heading} intro={data.body} />
      {cards.length ? (
        <Paged label="What we focus on">
          {cards.map((pt) => <MiniCard key={pt.title} photos={sectionGallery(pt.title)} title={pt.title} />)}
        </Paged>
      ) : null}
    </section>
  );
}

function Articles({ data }) {
  const site = useSite();
  const articles = site.articles || [];
  if (!articles.length) return null;
  return (
    <section className="mh-sec mh-articles">
      <Head title={data?.heading || 'Latest Guides & Articles'} intro={data?.intro} />
      <Paged label="Articles">
        {articles.map((a, i) => (
          <SmartLink key={a.slug} to={`/${a.slug}`} className="mh-mini mh-article">
            <span className="mh-article-cover"><ArticleCover article={a} index={i} size="sm" /></span>
            <span className="mh-mini-title">{a.title}</span>
            <span className="mh-article-meta"><Clock size={11} aria-hidden="true" />{a.readingMinutes} min</span>
          </SmartLink>
        ))}
      </Paged>
      {data?.cta?.label && isPublicLink(site, data.cta.url) ? <p className="mh-more"><SmartLink to={data.cta.url} className="mh-btn is-outline">{data.cta.label} <ArrowRight size={16} aria-hidden="true" /></SmartLink></p> : null}
    </section>
  );
}

const isIndustries = (s) => s.type === 'link_grid' && /industr/i.test(`${s.id} ${s.data?.heading || ''}`);
const isChallenges = (s) => s.type === 'link_grid' && (s.id === 'business-challenges' || /holding|challenge/i.test(s.data?.heading || ''));

// True when the section has its own phone version below (so its desktop block is hidden on phones).
export function hasMobileVersion(section) {
  const { type } = section;
  if (type === 'link_grid') return isIndustries(section) || isChallenges(section);
  return ['solution_grid', 'services', 'services_detail', 'projects', 'tools', 'process', 'process_roadmap', 'about', 'article_list', 'capabilities'].includes(type);
}

export function MobileSection({ section }) {
  const { type, data } = section;
  let block = null;
  if (isChallenges(section)) block = <Challenges data={data} />;
  else if (isIndustries(section)) block = <Industries data={data} />;
  else if (type === 'solution_grid' || type === 'services' || type === 'services_detail') block = <Solutions data={data} />;
  else if (type === 'projects') block = <CaseStudy data={data} />;
  else if (type === 'tools') block = <Expertise data={data} />;
  else if (type === 'process' || type === 'process_roadmap') block = <Process data={data} />;
  else if (type === 'about') block = <About data={data} />;
  else if (type === 'article_list') block = <Articles data={data} />;
  return block ? <div className="mh">{block}</div> : null;
}
