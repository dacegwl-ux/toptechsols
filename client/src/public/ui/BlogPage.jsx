import { useId, useMemo, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, BookOpen, Clock, Search, X } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Picture } from './Picture.jsx';
import { SmartLink } from './SmartLink.jsx';
import { usePageDesign } from './PageDesign.jsx';
import '../sections/articles.css';
import './portfolio.css';
import './blog-page.css';
import { GuideCard, GuideFeature, GuidesExplore } from './Guides.jsx';

/*
  Blog page. Header: the newest guide as an open "reading card" on the navy board, with the
  next one stacked behind. Index: after 21st.dev's "Filterable Blog Index" (featured story,
  then search and category chips above the grid), restyled in the site theme with
  Framer Motion for the chip pill and the card entrances.
*/

const EASE = [0.22, 1, 0.36, 1];
// "12 Dec 2026" in Pakistan time (UTC+5 all year, no daylight saving). Built by hand
// because loading the browser's time-zone data for Intl is slow on phones.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const dateLabel = (iso) => {
  const t = iso ? Date.parse(iso) : NaN;
  if (Number.isNaN(t)) return '';
  const d = new Date(t + 5 * 3600 * 1000);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};
const TONES = ['#1565c0', '#0d2946', '#0f766e', '#7c3aed', '#b45309'];

// A typographic cover for guides without an image: category, title and a few text lines.
export function ArticleCover({ article, index = 0, size = 'md' }) {
  if (article.cover) return <Picture media={article.cover} alt={article.cover.alt || ''} sizes={size === 'lg' ? '(min-width: 64rem) 46vw, 92vw' : '(min-width: 64rem) 30vw, 92vw'} imgClassName="bc-img" />;
  return (
    <div className={`bc-type bc-${size}`} style={{ '--tone': TONES[index % TONES.length] }} aria-hidden="true">
      <span className="bc-type-icon"><BookOpen size={size === 'lg' ? 30 : 22} /></span>
      <span className="bc-type-cat">{article.category}</span>
      <span className="bc-type-lines"><i /><i /><i className="short" /></span>
    </div>
  );
}

/* Header, left: the newest guides as quick links. */
export function BlogHeroLinks() {
  const { articles = [] } = useSite();
  const reduce = useReducedMotion();
  const latest = articles.slice(0, 3);
  if (!latest.length) return null;
  return (
    <div className="bhl">
      <p className="bhl-title">Latest reads</p>
      <ul>
        {latest.map((a, i) => (
          <m.li key={a.slug} {...(reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.55, ease: EASE, delay: 0.45 + i * 0.08 } })}>
            <SmartLink to={`/${a.slug}`} className="bhl-link">
              <span className="bhl-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="bhl-text"><strong>{a.title}</strong><small><Clock size={12} aria-hidden="true" />{a.readingMinutes} min read · {a.category}</small></span>
              <ArrowRight size={16} className="bhl-arrow" aria-hidden="true" />
            </SmartLink>
          </m.li>
        ))}
      </ul>
    </div>
  );
}

/* Header, right: reading card on the navy board. */
export function BlogHeroVisual() {
  const { articles = [] } = useSite();
  const reduce = useReducedMotion();
  const [first, second] = articles;
  const pop = (d, rot = 0) => (reduce ? {} : { initial: { opacity: 0, y: 26, rotate: 0 }, animate: { opacity: 1, y: 0, rotate: rot }, transition: { duration: 0.85, ease: EASE, delay: d } });
  return (
    <div className="bhv" aria-hidden="true">
      <div className="bhv-board">
        {second ? (
          <m.div className="bhv-card is-back" {...pop(0.15, 4)} style={reduce ? { rotate: 4 } : undefined}>
            <div className="bhv-cover"><ArticleCover article={second} index={1} /></div>
          </m.div>
        ) : null}
        {first ? (
          <m.div className="bhv-card" {...pop(0.35, -2)} style={reduce ? { rotate: -2 } : undefined}>
            <div className="bhv-cover"><ArticleCover article={first} index={0} /></div>
            <div className="bhv-body">
              <span className="bhv-chip"><i />{first.category}</span>
              <strong>{first.title}</strong>
              <small><Clock size={12} />{first.readingMinutes} min read{first.publishedAt ? ` · ${dateLabel(first.publishedAt)}` : ''}</small>
              <span className="bhv-progress"><b /></span>
            </div>
          </m.div>
        ) : (
          <div className="bhv-card"><div className="bhv-body"><span className="bhv-chip"><i />Guides</span><strong>Practical guides are on the way</strong></div></div>
        )}
        <m.span className="bhv-badge" {...pop(0.8)}><BookOpen size={15} />Practical guides</m.span>
      </div>
    </div>
  );
}


/* Blog listing: featured guide, search + category chips, grid with page numbers. */
export function BlogIndex({ id, data = {} }) {
  const { articles = [] } = useSite();
  const design = usePageDesign();
  const uid = useId();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [page, setPage] = useState(0);
  const gridRef = useRef(null);
  const pool = articles.filter((a) => a.slug !== design.slug);
  const categories = useMemo(() => ['All', ...new Set(pool.map((a) => a.category).filter(Boolean))], [pool]);
  const needle = q.trim().toLowerCase();
  const browsing = cat === 'All' && !needle;
  const spot = browsing && pool.length > 1 ? pool[0] : null;
  const list = pool
    .filter((a) => !(spot && a.slug === spot.slug))
    .filter((a) => cat === 'All' || a.category === cat)
    .filter((a) => !needle || `${a.title} ${a.excerpt} ${a.category}`.toLowerCase().includes(needle));
  const perPage = 12;
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  const current = Math.min(page, pages - 1);
  const shown = list.slice(current * perPage, current * perPage + perPage);
  const goTo = (n) => {
    setPage(n);
    const top = gridRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 80) gridRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const count = list.length + (spot ? 1 : 0);

  const counts = useMemo(() => {
    const m = new Map();
    pool.forEach((a) => m.set(a.category, (m.get(a.category) || 0) + 1));
    return m;
  }, [pool]);

  return (
    <section id={id} className="gx-index" aria-label={data.heading || 'Guides'}>
      <div className="page-container">
        <div className="gx-tools">
          {categories.length > 1 ? (
            <div className="gx-chips" role="group" aria-label="Filter by topic">
              {categories.map((c) => (
                <button key={c} type="button" className={`gx-chip${c === cat ? ' is-on' : ''}`} aria-pressed={c === cat} onClick={() => { setCat(c); setPage(0); }}>
                  {c === 'All' ? 'All guides' : c} <small>({c === 'All' ? pool.length : counts.get(c) || 0})</small>
                </button>
              ))}
            </div>
          ) : <span />}
          <div className="gx-search">
            <label htmlFor={`${uid}-q`} className="sr-only">Search guides</label>
            <Search size={17} aria-hidden="true" />
            <input id={`${uid}-q`} type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search guides, e.g. cost, SEO, timeline…" />
            {q ? <button type="button" onClick={() => { setQ(''); setPage(0); }} aria-label="Clear search"><X size={15} /></button> : null}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{`${count} guide${count === 1 ? '' : 's'} shown`}</p>

        {spot && current === 0 ? <GuideFeature article={spot} /> : null}

        {shown.length ? (
          <ul ref={gridRef} className="gx-grid">
            {shown.map((a, i) => <GuideCard key={a.slug} article={a} index={i + 1} />)}
          </ul>
        ) : spot ? null : (
          <div className="bix-empty"><Search size={22} aria-hidden="true" /><p>No guides match your search. Try another word or topic.</p></div>
        )}
        {pages > 1 ? (
          <nav className="ar-pager" aria-label="Guide pages">
            <button type="button" className="ar-pg ar-pg-arrow" onClick={() => goTo(Math.max(0, current - 1))} disabled={current === 0} aria-label="Previous page"><ArrowLeft size={18} /></button>
            {Array.from({ length: pages }, (_, n) => (
              <button key={n} type="button" className={`ar-pg${n === current ? ' is-current' : ''}`} aria-current={n === current ? 'page' : undefined} aria-label={`Page ${n + 1}`} onClick={() => goTo(n)}>{n + 1}</button>
            ))}
            <button type="button" className="ar-pg ar-pg-arrow" onClick={() => goTo(Math.min(pages - 1, current + 1))} disabled={current === pages - 1} aria-label="Next page"><ArrowRight size={18} /></button>
          </nav>
        ) : null}
        <GuidesExplore />
      </div>
    </section>
  );
}
