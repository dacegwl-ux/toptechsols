import { CardThumbnail } from '../ui/CardThumbnail.jsx';
import { cardSlotKey } from '../../../../shared/slotKeys.js';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import { useId, useMemo, useRef, useState } from 'react';

import { ArrowLeft, ArrowRight, CalendarCheck, Clock, MailCheck, Search, Video } from 'lucide-react';
import { m } from 'motion/react';
import './consultation.css';
import './articles.css';
import { useSite } from '../site.jsx';
import { Icon } from '../ui/Icon.jsx';
import { usePageDesign } from '../ui/PageDesign.jsx';
import { Picture } from '../ui/Picture.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { ConsultationForm, WebsiteAudit } from '../ui/LeadForms.jsx';
import { BlogIndex } from '../ui/BlogPage.jsx';
import { Band, SectionIntro } from './home.jsx';

/* Free website audit: instant check + manual audit request. */
export function AuditTool({ id, data, preview }) {
  return (
    <section id={id} className="page-container tts-content-section">
      <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} className="mb-8 max-w-3xl" />
      <div className="tts-audit-workspace"><WebsiteAudit preview={preview}/></div>
    </section>
  );
}

/* Free consultation: a navy "what to expect" panel beside a three-step booking form. */
const CONSULT_STEPS = [
  ['Send your request', 'Tell us a little about your project and when suits you.'],
  ['We confirm by email', 'We reply to agree a time that works for both sides.'],
  ['Meet online', 'Talk it through and leave with a clear next step.'],
];
export function Consultation({ id, data, preview }) {
  const points = (data.points ?? []).filter((p) => p.text);
  const reveal = (d = 0) => ({ initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: d } });
  return (
    <section id={id} className="page-container tts-content-section">
      <div className="cst">
        <m.aside className="cst-aside" {...reveal(0)}>
          <p className="cst-eyebrow"><i aria-hidden="true" />{data.eyebrow || 'Free consultation'}</p>
          {data.heading ? <h2 className="cst-heading">{data.heading}</h2> : null}
          {data.intro ? <p className="cst-intro">{data.intro}</p> : null}
          {points.length ? (
            <ul className="cst-points">
              {points.map((p, i) => (
                <li key={i}><span aria-hidden="true"><Icon name="check" size={13} strokeWidth={3.5} /></span>{p.text}</li>
              ))}
            </ul>
          ) : null}
          <div className="cst-how">
            <p className="cst-how-title">How it works</p>
            <ol>
              {CONSULT_STEPS.map(([title, text], i) => (
                <li key={title}><b>{String(i + 1).padStart(2, '0')}</b><div><strong>{title}</strong><span>{text}</span></div></li>
              ))}
            </ol>
          </div>
          <div className="cst-invite" aria-hidden="true">
            <div className="cst-cal"><small>Free</small><CalendarCheck size={22} /></div>
            <div>
              <strong>Your consultation</strong>
              <span><Video size={13} /> Online meeting · <MailCheck size={13} /> Confirmed by email</span>
            </div>
          </div>
        </m.aside>
        <m.div className="cst-panel" {...reveal(0.12)}>
          <div className="cst-panel-head">
            <div>
              <p>Book in three short steps</p>
              <h3>Request your free consultation</h3>
            </div>
            <span className="cst-badge">No obligation</span>
          </div>
          <ConsultationForm preview={preview} />
        </m.div>
      </div>
    </section>
  );
}

/* Two highlighted cards: free audit and free consultation. */
export function LeadChoices({ id, data }) {
  const site = useSite();
  const cards = [data.audit, data.consult].filter((c) => c?.title && isPublicLink(site,c.url));
  if (!cards.length) return null;
  return (
    <Band id={id} tone={data.tone} className="py-12 lg:py-16">
      <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} centered />
      <ul className="mt-9 grid gap-5 md:grid-cols-2">
        {cards.map((c, i) => (
          <li key={i} className={`lead-card ${i === 0 ? 'lead-card-primary' : ''}`}>
            <CardThumbnail topic={`${c.title} ${c.icon}`} slot={cardSlotKey('free-offers', c.title)}/>
            <h3 className="mt-4 text-2xl font-extrabold">{c.title}</h3>
            {c.text ? <p className="lead-card-text mt-2">{c.text}</p> : null}
            {c.ctaLabel && c.url ? (
              <SmartLink to={c.url} className={`btn mt-6 ${i === 0 ? 'btn-light' : 'btn-primary'}`}>
                {c.ctaLabel}
                <ArrowRight size={18} className="arrow-shift" aria-hidden="true" />
              </SmartLink>
            ) : null}
          </li>
        ))}
      </ul>
    </Band>
  );
}

const dateLabel = (iso) => {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Karachi' });
  } catch {
    return '';
  }
};

/* Articles & guides: newest first, with search and category filters. Works without JavaScript (all shown). */
export function ArticleList({ id, data }) {
  const { articles = [] } = useSite();
  const design = usePageDesign();
  const uid = useId();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const categories = useMemo(() => ['All', ...new Set(articles.map((a) => a.category))], [articles]);
  const limit = data.limit === 'all' || !data.limit ? Infinity : Number(data.limit);
  const searchable = data.showSearch !== false && limit === Infinity;
  // The latest-articles band shows 4 per page; the blog listing 9. With more, page numbers appear.
  const perPage = searchable ? 9 : 4;
  const [page, setPage] = useState(0);
  const gridRef = useRef(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return articles
      .filter((a) => a.slug !== design.slug)
      .filter((a) => cat === 'All' || a.category === cat)
      .filter((a) => !needle || `${a.title} ${a.excerpt} ${a.category}`.toLowerCase().includes(needle));
  }, [articles, cat, q, design.slug]);
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  const current = Math.min(page, pages - 1);
  const shown = list.slice(current * perPage, current * perPage + perPage);
  const goTo = (n) => {
    setPage(n);
    const top = gridRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 80) gridRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!articles.length && !searchable) return null;
  if (searchable) return <BlogIndex id={id} data={data} />;
  return (
    <Band id={id} tone={data.tone} className="py-12 lg:py-16">
      <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} centered />
      {searchable ? (
        <div className="tts-article-controls">
          <div className="relative">
            <label htmlFor={`${uid}-q`} className="sr-only">
              Search articles
            </label>
            <Search size={20} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate" aria-hidden="true" />
            <input
              id={`${uid}-q`}
              type="search"
              value={q}
              onChange={(e) => { setQ(e.target.value); setPage(0); }}
              placeholder="Search guides — e.g. Search Console, ChatGPT, ranking…"
              className="min-h-12 w-full rounded-full border border-line bg-white pl-12 pr-4 text-base shadow-[var(--shadow-card)] outline-none focus:border-blue-strong focus:ring-2 focus:ring-blue/30"
            />
          </div>
          <div role="group" aria-label="Filter by category" className="flex flex-wrap justify-center gap-2">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => { setCat(c); setPage(0); }}
                className={`min-h-10 rounded-full border px-4 text-sm font-bold transition-colors duration-300 ${
                  cat === c ? 'border-blue-strong bg-blue-strong text-white' : 'border-line bg-white text-navy hover:border-blue-strong'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {searchable ? `${list.length} article${list.length === 1 ? '' : 's'} shown` : ''}
      </p>
      {list.length ? (
        <ul ref={gridRef} key={current} className={`ar-grid ${searchable ? 'ar-grid-3' : 'ar-grid-4'}`}>
          {shown.map((a, i) => (
            <li key={a.slug} className="ar-card" style={{ '--i': i }}>
              <div className="ar-media">
                {a.cover ? (
                  <Picture media={a.cover} alt={a.cover.alt || ""} sizes="(min-width: 64rem) 30vw, (min-width: 40rem) 46vw, 92vw" imgClassName="ar-img" />
                ) : (
                  <div className="tts-article-placeholder ar-img"><CardThumbnail topic={`${a.title} ${a.category}`} /></div>
                )}
                <span className="ar-cat"><i aria-hidden="true" />{a.category}</span>
              </div>
              <div className="ar-body">
                <p className="ar-meta"><Clock size={13} aria-hidden="true" />{a.readingMinutes} min read{a.publishedAt ? <><span aria-hidden="true">·</span><time dateTime={a.publishedAt}>{dateLabel(a.publishedAt)}</time></> : null}</p>
                <h3 className="ar-title">
                  <SmartLink to={`/${a.slug}`} className="ar-link">{a.title}</SmartLink>
                </h3>
                {a.excerpt ? <p className="ar-text">{a.excerpt}</p> : null}
                <span className="ar-more" aria-hidden="true">Read article <span className="ar-arrow"><ArrowRight size={16} /></span></span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-9 text-center text-slate">No articles match your search. Try another word or category.</p>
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
      {data.cta?.label && data.cta?.url ? (
        <p className="mt-9 text-center">
          <SmartLink to={data.cta.url} className="btn btn-outline">
            {data.cta.label}
            <ArrowRight size={18} className="arrow-shift" aria-hidden="true" />
          </SmartLink>
        </p>
      ) : null}
    </Band>
  );
}
