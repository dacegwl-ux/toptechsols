import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CalendarDays, Check, Clock, Layers, Link2, ListOrdered, MessageCircle, Share2 } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Picture } from './Picture.jsx';
import { SmartLink } from './SmartLink.jsx';
import { usePageDesign } from './PageDesign.jsx';
import { ArticleCover, dateLabel } from './BlogPage.jsx';
import { whatsappHref } from './QuoteForm.jsx';
import { Breadcrumbs } from '../sections/more.jsx';
import './guides.css';

/*
  Guides library and guide pages, laid out like a technical reference library: a stats panel
  in the listing header, counted topic filters, a featured guide and a dense card grid; on a
  guide, a meta row, full-width cover with a figure caption, a quick-summary box, and a sticky
  sidebar with the contents, the facts about the guide and a project call to action.
  Everything shown comes from the published guides themselves.
*/

const slugify = (s) => s.toLowerCase().replace(/&[a-z]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;|&rsquo;/g, '’').trim();

// Gives every H2 an id (for the contents list) and turns the FAQ part into question boxes.
export function prepareArticle(html = '') {
  const toc = [];
  const used = new Set();
  let out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (m, attrs = '', inner) => {
    const text = plain(inner);
    let id = slugify(text) || 'section';
    while (used.has(id)) id += '-2';
    used.add(id);
    toc.push({ id, text });
    return `<h2 id="${id}"${attrs.replace(/\sid="[^"]*"/, '')}>${inner}</h2>`;
  });
  const faq = out.search(/<h2[^>]*>\s*(frequently asked questions|faqs?)\b/i);
  if (faq >= 0) {
    const headEnd = out.indexOf('</h2>', faq) + 5;
    const next = out.indexOf('<h2', headEnd);
    const end = next < 0 ? out.length : next;
    const part = out.slice(headEnd, end).replace(/<h3(\s[^>]*)?>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3|$)/g, (m, a = '', q, ans) => `<div class="gx-faq"><h3${a}>${q}</h3><div class="gx-faq-a">${ans}</div></div>`);
    out = `${out.slice(0, headEnd)}<div class="gx-faqs">${part}</div>${out.slice(end)}`;
  }
  return { html: out, toc };
}

/* ---------- Guides listing ---------- */

export function GuidesHeader({ data, crumbs, H = 'h1' }) {
  const { articles = [] } = useSite();
  const topics = new Set(articles.map((a) => a.category).filter(Boolean)).size;
  const avg = articles.length ? Math.round(articles.reduce((n, a) => n + (a.readingMinutes || 0), 0) / articles.length) : 0;
  const latest = articles.map((a) => a.updatedAt || a.publishedAt).filter(Boolean).sort().pop();
  const stats = [
    ['Guides published', articles.length],
    ['Topics covered', topics],
    ['Average read', avg ? `${avg} min` : '—'],
    ['Last updated', latest ? dateLabel(latest) : '—'],
  ];
  return (
    <header className="gx-head tts-inner-hero">
      <div className="page-container">
        {crumbs?.length ? <Breadcrumbs items={crumbs} /> : null}
        <div className="gx-head-grid">
          <div>
            <p className="gx-eyebrow">{data.eyebrow || 'Practical guides library'}<i aria-hidden="true" />TopTechSolutions</p>
            <H className="gx-title">{data.heading}</H>
            {data.intro ? <p className="gx-lead">{data.intro}</p> : null}
          </div>
          {articles.length ? (
            <dl className="gx-stats">
              {stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export function GuideCard({ article, index = 0, headingTag: Hd = 'h3' }) {
  return (
    <li className="gx-card">
      <div className="gx-card-media"><ArticleCover article={article} index={index} /></div>
      <div className="gx-card-body">
        <p className="gx-card-meta"><span>{article.category}</span><span><Clock size={12} aria-hidden="true" />{article.readingMinutes} min read</span></p>
        <Hd className="gx-card-title"><SmartLink to={`/${article.slug}`} className="gx-cover-link">{article.title}</SmartLink></Hd>
        {article.excerpt ? <p className="gx-card-text">{article.excerpt}</p> : null}
        <p className="gx-card-foot"><span className="gx-read">Read guide <ArrowRight size={14} aria-hidden="true" /></span>{article.publishedAt ? <time dateTime={article.publishedAt}>{dateLabel(article.publishedAt)}</time> : null}</p>
      </div>
    </li>
  );
}

export function GuideFeature({ article }) {
  const sections = article.sections;
  return (
    <article className="gx-feature">
      <div className="gx-feature-media"><ArticleCover article={article} index={0} size="lg" /><span className="gx-badge"><BookOpen size={13} aria-hidden="true" />Featured guide</span></div>
      <div className="gx-feature-body">
        <p className="gx-card-meta"><span>{article.category}</span><span><Clock size={12} aria-hidden="true" />{article.readingMinutes} min read</span></p>
        <h3 className="gx-feature-title"><SmartLink to={`/${article.slug}`} className="gx-cover-link">{article.title}</SmartLink></h3>
        {article.excerpt ? <p className="gx-feature-text">{article.excerpt}</p> : null}
        <dl className="gx-mini">
          <div><dt>Reading time</dt><dd>{article.readingMinutes} minutes</dd></div>
          <div><dt>{sections ? 'Sections' : 'Published'}</dt><dd>{sections || (article.publishedAt ? dateLabel(article.publishedAt) : '—')}</dd></div>
        </dl>
        <p className="gx-card-foot"><span className="gx-read">Read the complete guide <ArrowRight size={14} aria-hidden="true" /></span>{article.publishedAt ? <time dateTime={article.publishedAt}>{dateLabel(article.publishedAt)}</time> : null}</p>
      </div>
    </article>
  );
}

// Services band under the guides: the first four published services, then the rest as links.
export function GuidesExplore() {
  const { services = [] } = useSite();
  const list = services.filter((s) => s.title && s.slug && !s.parentServiceId);
  if (!list.length) return null;
  const top = list.slice(0, 4);
  const rest = list.slice(4, 12);
  return (
    <section className="gx-explore" aria-labelledby="gx-explore-h">
      <div className="gx-explore-head">
        <div>
          <p className="gx-eyebrow">Put the guides into practice</p>
          <h2 id="gx-explore-h" className="gx-h2">Explore TopTechSolutions services</h2>
        </div>
        <SmartLink to="/contact" className="gx-btn">Get a free quote <ArrowRight size={16} aria-hidden="true" /></SmartLink>
      </div>
      <ul className="gx-explore-grid">
        {top.map((s, i) => (
          <li key={s.id || s.slug} style={{ '--k': i }}>
            <SmartLink to={`/services/${s.slug}`} className="gx-explore-tile">
              <span className="gx-explore-ic" aria-hidden="true"><Layers size={18} /></span>
              <strong>{s.title}</strong>
              {s.summary ? <small>{s.summary}</small> : null}
            </SmartLink>
          </li>
        ))}
      </ul>
      {rest.length ? (
        <p className="gx-explore-links">{rest.map((s) => <SmartLink key={s.id || s.slug} to={`/services/${s.slug}`}>{s.title}</SmartLink>)}</p>
      ) : null}
    </section>
  );
}

/* ---------- Guide page ---------- */

function ShareButton({ title }) {
  const [done, setDone] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else { await navigator.clipboard.writeText(url); setDone(true); window.setTimeout(() => setDone(false), 2000); }
    } catch { /* cancelled */ }
  };
  return (
    <button type="button" className="gx-share" onClick={share}>
      {done ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}{done ? 'Link copied' : 'Share guide'}
    </button>
  );
}

export function ArticleHero({ data, crumbs, H = 'h1' }) {
  const design = usePageDesign();
  const a = design.article || {};
  const cover = a.cover || data.image?.media;
  const updated = a.updatedAt || design.publishedAt;
  return (
    <header className="gx-ahead tts-inner-hero">
      <div className="page-container">
        {crumbs?.length ? <Breadcrumbs items={crumbs} /> : null}
        <p className="gx-ameta">
          <span className="gx-acat">{a.category || design.label}</span>
          {a.readingMinutes ? <span><Clock size={14} aria-hidden="true" />{a.readingMinutes} min read</span> : null}
          {updated ? <span><CalendarDays size={14} aria-hidden="true" />Updated <time dateTime={updated}>{dateLabel(updated)}</time></span> : null}
        </p>
        <H className="gx-atitle">{data.heading}</H>
        {data.intro ? <p className="gx-lead">{data.intro}</p> : null}
        <div className="gx-byline">
          <p>By the <strong>TopTechSolutions team</strong><span aria-hidden="true">·</span>Web &amp; software development</p>
          <ShareButton title={data.heading} />
        </div>
        {cover ? (
          <figure className="gx-cover">
            <Picture media={cover} alt={cover.alt || ''} priority sizes="(min-width: 80rem) 76rem, 94vw" imgClassName="gx-cover-img" />
            {cover.alt ? <figcaption>Fig. 1 — {cover.alt}</figcaption> : null}
          </figure>
        ) : null}
      </div>
    </header>
  );
}

function useActive(ids) {
  const [active, setActive] = useState(ids[0] || '');
  useEffect(() => {
    if (!ids.length || typeof IntersectionObserver === 'undefined') return undefined;
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top);
      if (vis[0]) setActive(vis[0].target.id);
    }, { rootMargin: '-90px 0px -65% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

export function ArticleBody({ id, html, heading }) {
  const design = usePageDesign();
  const { contact = {} } = useSite();
  const prepared = useMemo(() => prepareArticle(html), [html]);
  const ids = useMemo(() => prepared.toc.map((t) => t.id), [prepared]);
  const active = useActive(ids);
  const a = design.article || {};
  const wa = whatsappHref(contact.whatsapp, a.title ? `help after reading “${a.title}”` : '');
  const updated = a.updatedAt || design.publishedAt;
  return (
    <section id={id} className="page-container gx-body">
      <div className="gx-content tts-editorial-body rich-text">
        {heading ? <h2>{heading}</h2> : null}
        <div dangerouslySetInnerHTML={{ __html: prepared.html }} />
      </div>
      <aside className="gx-side" aria-label="About this guide">
        {prepared.toc.length > 1 ? (
          <nav className="gx-box gx-toc" aria-label="In this guide">
            <p className="gx-box-title"><ListOrdered size={15} aria-hidden="true" />In this guide</p>
            <ol>
              {prepared.toc.map((t, i) => (
                <li key={t.id}><a href={`#${t.id}`} className={active === t.id ? 'is-on' : undefined} aria-current={active === t.id ? 'true' : undefined}><b>{String(i + 1).padStart(2, '0')}</b>{t.text}</a></li>
              ))}
            </ol>
          </nav>
        ) : null}
        <div className="gx-box gx-facts">
          <p className="gx-box-title gx-red"><BookOpen size={15} aria-hidden="true" />Guide at a glance</p>
          <dl>
            {a.readingMinutes ? <div><dt>Reading time</dt><dd>{a.readingMinutes} minutes</dd></div> : null}
            {prepared.toc.length ? <div><dt>Sections</dt><dd>{prepared.toc.length}</dd></div> : null}
            {a.category ? <div><dt>Topic</dt><dd>{a.category}</dd></div> : null}
            {updated ? <div><dt>Last updated</dt><dd>{dateLabel(updated)}</dd></div> : null}
          </dl>
        </div>
        <div className="gx-box gx-cta">
          <p className="gx-box-title">Free consultation</p>
          <p className="gx-cta-h">Need this done for your business?</p>
          <p className="gx-cta-t">Tell us what you need. We’ll suggest the right scope and send a tailored proposal.</p>
          <SmartLink to="/contact" className="gx-btn gx-btn-light">Get a free quote <ArrowRight size={16} aria-hidden="true" /></SmartLink>
          {wa ? <a href={wa} target="_blank" rel="noopener noreferrer" className="gx-cta-wa"><MessageCircle size={16} aria-hidden="true" />Chat on WhatsApp<span className="sr-only"> (opens in a new tab)</span></a> : null}
          <a href="#top" className="gx-cta-top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Link2 size={14} aria-hidden="true" />Back to top</a>
        </div>
      </aside>
    </section>
  );
}

export function RelatedGuides({ id, data = {} }) {
  const { articles = [] } = useSite();
  const design = usePageDesign();
  const others = articles.filter((a) => a.slug !== design.slug);
  const cat = design.article?.category;
  const list = [...others.filter((a) => a.category === cat), ...others.filter((a) => a.category !== cat)].slice(0, 3);
  if (!list.length) return null;
  return (
    <section id={id} className="page-container gx-related" aria-labelledby={`${id}-h`}>
      <div className="gx-related-head">
        <h2 id={`${id}-h`} className="gx-h2">{data.heading && data.heading !== 'More Guides' ? data.heading : 'More practical guides'}</h2>
        <SmartLink to={data.cta?.url || '/blog'} className="gx-all">All guides <ArrowRight size={15} aria-hidden="true" /></SmartLink>
      </div>
      <ul className="gx-grid">{list.map((a, i) => <GuideCard key={a.slug} article={a} index={i + 1} />)}</ul>
    </section>
  );
}
