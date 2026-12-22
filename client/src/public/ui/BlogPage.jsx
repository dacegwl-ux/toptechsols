import { useId, useMemo, useRef, useState } from 'react';
import { LazyMotion, m, useReducedMotion } from 'motion/react';
import { loadMotionFeatures } from './loadMotion.js';
import { ArrowLeft, ArrowRight, BookOpen, Clock, Search, X } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Picture } from './Picture.jsx';
import { SmartLink } from './SmartLink.jsx';
import { usePageDesign } from './PageDesign.jsx';
import '../sections/articles.css';
import './portfolio.css';
import './blog-page.css';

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
const dateLabel = (iso) => {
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

function Spotlight({ article }) {
  return (
    <m.article className="bsp" initial={{ opacity: 0, y: 26 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.7, ease: EASE }}>
      <div className="bsp-media"><ArticleCover article={article} index={0} size="lg" /></div>
      <div className="bsp-body">
        <p className="bsp-kicker"><span>Latest guide</span><span className="bsp-cat"><i />{article.category}</span></p>
        <h3 className="bsp-title"><SmartLink to={`/${article.slug}`} className="bsp-link">{article.title}</SmartLink></h3>
        {article.excerpt ? <p className="bsp-text">{article.excerpt}</p> : null}
        <p className="bsp-meta"><Clock size={14} aria-hidden="true" />{article.readingMinutes} min read{article.publishedAt ? <><span aria-hidden="true">·</span><time dateTime={article.publishedAt}>{dateLabel(article.publishedAt)}</time></> : null}</p>
        <span className="btn btn-primary bsp-btn" aria-hidden="true">Read article <ArrowRight size={17} /></span>
      </div>
    </m.article>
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
  const perPage = 9;
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  const current = Math.min(page, pages - 1);
  const shown = list.slice(current * perPage, current * perPage + perPage);
  const goTo = (n) => {
    setPage(n);
    const top = gridRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 80) gridRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const count = list.length + (spot ? 1 : 0);

  return (
    <LazyMotion features={loadMotionFeatures}>
      <section id={id} className="bix" aria-label={data.heading || 'Articles'}>
        <div className="page-container">
          <div className="bix-head">
            <p className="bix-eyebrow"><BookOpen size={15} aria-hidden="true" />{data.eyebrow || 'Knowledge hub'}</p>
            <h2 className="bix-heading">{data.heading || 'Latest Articles & Guides'}</h2>
            {data.intro ? <p className="bix-intro">{data.intro}</p> : null}
          </div>

          {spot ? <Spotlight article={spot} /> : null}

          <div className="bix-tools">
            <div className="bix-search">
              <label htmlFor={`${uid}-q`} className="sr-only">Search articles</label>
              <Search size={19} aria-hidden="true" />
              <input id={`${uid}-q`} type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search guides, e.g. cost, SEO, timeline…" />
              {q ? <button type="button" onClick={() => { setQ(''); setPage(0); }} aria-label="Clear search"><X size={16} /></button> : null}
            </div>
            {categories.length > 1 ? (
              <div className="pw-filters bix-chips" role="group" aria-label="Filter by category">
                {categories.map((c) => (
                  <button key={c} type="button" className={`pw-chip${c === cat ? ' is-on' : ''}`} aria-pressed={c === cat} onClick={() => { setCat(c); setPage(0); }}>
                    {c === cat ? <m.span layoutId="bix-pill" className="pw-chip-pill" transition={{ type: 'spring', stiffness: 420, damping: 34 }} /> : null}
                    <span className="pw-chip-label">{c === 'All' ? 'All topics' : c}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <p className="sr-only" aria-live="polite">{`${count} article${count === 1 ? '' : 's'} shown`}</p>

          {shown.length ? (
            <ul ref={gridRef} key={`${current}-${cat}-${needle}`} className="ar-grid ar-grid-3 bix-grid">
              {shown.map((a, i) => (
                <li key={a.slug} className="ar-card bix-card" style={{ '--i': i }}>
                  <div className="ar-media"><ArticleCover article={a} index={i + 1} /><span className="ar-cat"><i aria-hidden="true" />{a.category}</span></div>
                  <div className="ar-body">
                    <p className="ar-meta"><Clock size={13} aria-hidden="true" />{a.readingMinutes} min read{a.publishedAt ? <><span aria-hidden="true">·</span><time dateTime={a.publishedAt}>{dateLabel(a.publishedAt)}</time></> : null}</p>
                    <h3 className="ar-title"><SmartLink to={`/${a.slug}`} className="ar-link">{a.title}</SmartLink></h3>
                    {a.excerpt ? <p className="ar-text">{a.excerpt}</p> : null}
                    <span className="ar-more" aria-hidden="true">Read article <span className="ar-arrow"><ArrowRight size={16} /></span></span>
                  </div>
                </li>
              ))}
            </ul>
          ) : spot ? null : (
            <div className="bix-empty"><Search size={22} aria-hidden="true" /><p>No articles match your search. Try another word or topic.</p></div>
          )}
          {pages > 1 ? (
            <nav className="ar-pager" aria-label="Article pages">
              <button type="button" className="ar-pg ar-pg-arrow" onClick={() => goTo(Math.max(0, current - 1))} disabled={current === 0} aria-label="Previous page"><ArrowLeft size={18} /></button>
              {Array.from({ length: pages }, (_, n) => (
                <button key={n} type="button" className={`ar-pg${n === current ? ' is-current' : ''}`} aria-current={n === current ? 'page' : undefined} aria-label={`Page ${n + 1}`} onClick={() => goTo(n)}>{n + 1}</button>
              ))}
              <button type="button" className="ar-pg ar-pg-arrow" onClick={() => goTo(Math.min(pages - 1, current + 1))} disabled={current === pages - 1} aria-label="Next page"><ArrowRight size={18} /></button>
            </nav>
          ) : null}
        </div>
      </section>
    </LazyMotion>
  );
}
