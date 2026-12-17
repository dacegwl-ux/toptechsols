import { ChallengeCards } from './ChallengeCards.jsx';
import { CardThumbnail } from '../ui/CardThumbnail.jsx';
import { cardSlotKey } from '../../../../shared/slotKeys.js';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import { useId, useRef, useState } from 'react';

import { ArrowRight, ArrowUpRight, ChevronRight, Mail, MapPin, MessageCircle, Minus, Phone, Plus } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Icon } from '../ui/Icon.jsx';
import { SocialLogo } from '../ui/BrandLogo.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { StackHeroVisual } from '../ui/StackVisuals.jsx';
import { PortfolioHeroList, PortfolioHeroVisual } from '../ui/PortfolioShowcase.jsx';
import { ProductArt, HeroActions, ReadingAside, usePageDesign } from '../ui/PageDesign.jsx';
import { Picture } from '../ui/Picture.jsx';
import { QuoteForm } from '../ui/QuoteForm.jsx';
import { Band, ImageCard, SectionIntro, Services, isRedundantLabel } from './home.jsx';
import { HIRE_PLATFORMS, SOCIAL_LABELS } from '../../../../shared/constants.js';

/* 10 — Get a Free Quote */
const QUOTE_POINTS = [
  { icon: 'shield-check', title: 'No Obligation', text: 'Get expert advice and a clear quote.' },
  { icon: 'layers', title: 'Tailored Solutions', text: 'A plan that fits your business goals.' },
  { icon: 'handshake', title: 'Direct Communication', text: 'Clear, quick and transparent process.' },
];

export function Quote({ id, data, preview }) {
  return (
    <section id={id} className="page-container py-4 lg:py-6">
      <div className="panel tts-quote-layout grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] lg:gap-10">
        {/* Intro on top, reassurance points at the bottom: the column spans the full height of the form. */}
        <div className="flex flex-col justify-between gap-8 lg:border-r lg:border-line lg:pr-10">
          <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} pill />
          <ul className="space-y-5">
            {QUOTE_POINTS.map((point) => (
              <li key={point.title} className="flex items-center gap-3.5">
                <span className="icon-chip !h-11 !w-11">
                  <Icon name={point.icon} size={20} />
                </span>
                <span>
                  <span className="block font-[family-name:var(--font-heading)] font-extrabold leading-tight">{point.title}</span>
                  <span className="block text-sm text-slate">{point.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <QuoteForm submitLabel={data.submitLabel || 'Get My Free Quote'} preview={preview} />
      </div>
    </section>
  );
}

/* 11 — FAQ: buttons with aria-expanded, arrow-key navigation, answers always present in the HTML. */
export function Faq({ id, data }) {
  const { faqs } = useSite();
  const [open, setOpen] = useState(() => new Set());
  const uid = useId();
  const buttons = useRef([]);
  const assurances = (data.assurances ?? []).filter((a) => a.title);
  if (!faqs.length) return null;

  const toggle = (faqId) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(faqId)) next.delete(faqId);
      else next.add(faqId);
      return next;
    });

  const onKeyDown = (e, index) => {
    const last = faqs.length - 1;
    const target =
      e.key === 'ArrowDown' ? (index === last ? 0 : index + 1) : e.key === 'ArrowUp' ? (index === 0 ? last : index - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;
    if (target === null) return;
    e.preventDefault();
    buttons.current[target]?.focus();
  };

  return (
    <section id={id} className={data.tone === 'alt' || data.tone === 'dark' ? 'band band-alt py-10 lg:py-14' : 'py-4 lg:py-6'}>
      <div className="page-container">
        {/* Without JavaScript every answer is simply shown. */}
        <noscript>
          <style>{'.faq-panel{grid-template-rows:1fr!important}.faq-panel>div{visibility:visible!important}'}</style>
        </noscript>
        <div className="panel grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] lg:gap-10">
          <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} pill className="lg:border-r lg:border-line lg:pr-10" />
          <div className="space-y-3.5">
            {faqs.map((f, index) => {
              const isOpen = open.has(f.id);
              const buttonId = `${uid}-q-${f.id}`;
              const panelId = `${uid}-a-${f.id}`;
              return (
                <div key={f.id} className="faq-item rounded-xl">
                  <h3>
                    <button
                      type="button"
                      id={buttonId}
                      ref={(el) => {
                        buttons.current[index] = el;
                      }}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(f.id)}
                      onKeyDown={(e) => onKeyDown(e, index)}
                      className="flex min-h-14 w-full items-center gap-4 rounded-xl px-5 py-3.5 text-left font-[family-name:var(--font-heading)] font-extrabold"
                    >
                      <span className="faq-icon grid h-9 w-9 flex-none place-items-center rounded-full">
                        <Icon name={f.icon} size={18} />
                      </span>
                      <span className="flex-1">{f.question}</span>
                      {isOpen ? <Minus size={20} className="flex-none" aria-hidden="true" /> : <Plus size={20} className="flex-none" aria-hidden="true" />}
                    </button>
                  </h3>
                  <div id={panelId} role="region" aria-labelledby={buttonId} className="faq-panel" data-open={isOpen ? 'true' : 'false'}>
                    <div>
                      <div className="rich-text px-5 pb-5 text-slate sm:pl-[4.25rem]" dangerouslySetInnerHTML={{ __html: f.answerHtml }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {assurances.length ? (
          <ul className="mt-10 grid gap-6 rounded-2xl border border-line bg-white px-6 py-6 shadow-[var(--shadow-card)] sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line sm:px-2">
            {assurances.map((a, i) => (
              <li key={i} className="chip-host flex items-center gap-3.5 sm:justify-center sm:px-6">
                <span className="icon-chip">
                  <Icon name={a.icon} size={24} />
                </span>
                <span>
                  <span className="block font-[family-name:var(--font-heading)] font-extrabold leading-tight">{a.title}</span>
                  <span className="block text-sm text-slate">{a.text}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

/* Packages: Static / Dynamic tabs. Both panels are in the HTML (the inactive one is hidden), so
   search engines can read every package; tabs follow the WAI-ARIA tabs pattern. */
export function Packages({ id, data }) {
  const uid = useId();
  const groups = [
    { key: 'static', label: data.staticLabel || 'Static Websites', intro: data.staticIntro },
    { key: 'dynamic', label: data.dynamicLabel || 'Dynamic Websites', intro: data.dynamicIntro },
    { key: 'marketing', label: data.marketingLabel || 'Digital Marketing', intro: data.marketingIntro },
  ]
    .map((g) => ({ ...g, items: (data.items ?? []).filter((p) => p.group === g.key && p.name) }))
    .filter((g) => g.items.length);
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  if (!groups.length) return null;
  const onKey = (e, i) => {
    const next = e.key === 'ArrowRight' ? (i + 1) % groups.length : e.key === 'ArrowLeft' ? (i - 1 + groups.length) % groups.length : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };
  return (
    <section id={id} className="page-container py-10 lg:py-12">
      <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} centered />
      {groups.length > 1 ? (
        <div
          role="tablist"
          aria-label="Package type"
          className="mx-auto mt-7 flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-[1.75rem] border border-line bg-white p-1 shadow-[var(--shadow-card)]"
        >
          {groups.map((g, i) => (
            <button
              key={g.key}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${g.key}`}
              aria-selected={active === i}
              aria-controls={`${uid}-panel-${g.key}`}
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={`min-h-11 rounded-full px-4 font-[family-name:var(--font-heading)] text-sm font-extrabold transition-colors duration-300 sm:px-6 ${
                active === i ? 'bg-blue-strong text-white shadow-[var(--shadow-button)]' : 'text-navy hover:bg-ice'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      ) : null}
      {groups.map((g, i) => (
        <div
          key={g.key}
          id={`${uid}-panel-${g.key}`}
          role={groups.length > 1 ? 'tabpanel' : undefined}
          aria-labelledby={groups.length > 1 ? `${uid}-tab-${g.key}` : undefined}
          hidden={active !== i}
        >
          {g.intro ? <p className="mx-auto mt-5 max-w-2xl text-center text-slate">{g.intro}</p> : null}
          <ul className={`mt-8 grid gap-5 md:grid-cols-2 ${g.items.length >= 3 ? 'lg:grid-cols-3' : 'mx-auto max-w-4xl'}`}>
            {g.items.map((pkg) => {
              const features = String(pkg.features || '')
                .split('\n')
                .map((f) => f.trim())
                .filter(Boolean);
              return (
                <li key={pkg.name} className={`card lift tts-package-card relative flex flex-col p-6 lg:p-7 ${pkg.highlighted ? 'package-highlight' : ''}`}>
                  {pkg.highlighted ? (
                    <span className="absolute -top-3 left-6 rounded-full bg-blue-strong px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">Recommended</span>
                  ) : null}
                  <CardThumbnail topic={pkg.name} slot={cardSlotKey('packages', pkg.name)}/><h3 className="text-xl font-extrabold">{pkg.name}</h3>
                  {pkg.tagline ? <p className="mt-1.5 text-sm text-slate">{pkg.tagline}</p> : null}
                  {pkg.price ? (
                    <p className="mt-5 border-b border-line pb-5">
                      <span className="font-[family-name:var(--font-heading)] text-2xl font-extrabold text-blue-strong">{pkg.price}</span>
                      {pkg.priceNote ? <span className="ml-2 text-sm text-slate">{pkg.priceNote}</span> : null}
                    </p>
                  ) : null}
                  {features.length ? (
                    <ul className="mt-5 space-y-2.5">
                      {features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-[0.9375rem]">
                          <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-ice text-blue-strong">
                            <Icon name="check" size={13} strokeWidth={3} />
                          </span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {pkg.ctaLabel && pkg.ctaUrl ? (
                    <span className="mt-auto pt-7">
                      <SmartLink to={pkg.ctaUrl} className={`btn w-full ${pkg.highlighted ? 'btn-primary' : 'btn-outline'}`}>
                        {pkg.ctaLabel}
                        <ArrowRight size={18} className="arrow-shift" aria-hidden="true" />
                      </SmartLink>
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/* Link cards: industries, guides and other internal links. */
export function LinkGrid({ id, data }) {
  const site = useSite();
  const items = (data.items ?? []).filter(i => i.title && isPublicLink(site,i.url));
  if (!items.length) return null;
  if (id === 'business-challenges') return <Band id={id} tone={data.tone} className="tts-preview-band">
    <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro}/>
    <ChallengeCards items={items}/>
    {data.cta?.label && <SmartLink to={data.cta.url} className="btn btn-outline mt-7">{data.cta.label}<ArrowRight size={18}/></SmartLink>}
  </Band>;
  const visual = true;
  return <Band id={id} tone={data.tone} className="tts-preview-band tts-link-section">
    <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro}/>
    <ul className={`tts-link-grid ${visual ? 'tts-link-visual' : ''}`}>
      {items.map((item,i) => item.image?.media ? <ImageCard key={`${item.url}-${item.title}`} to={item.url} media={item.image.media} alt={item.image.alt || ''} title={item.title} text={item.text} icon={item.icon}/> : <li key={`${item.url}-${item.title}`}><SmartLink to={item.url} className={`tts-preview-tile tts-inner-tile tts-tile-${i%4}`}>
        <CardThumbnail topic={`${item.title} ${item.icon}`} />
        <h3>{item.title}</h3>{item.text && <p>{item.text}</p>}
        <span>Explore details <ArrowRight size={16}/></span>
      </SmartLink></li>)}
    </ul>
    {data.cta?.label && data.cta?.url && <SmartLink to={data.cta.url} className="btn btn-outline mt-7">{data.cta.label}<ArrowRight size={18}/></SmartLink>}
  </Band>;
}

/* Team: one card per published team member. Without a photo, the person's initials are shown. */
const initialsOf = (name) =>
  String(name || '')
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

export function Team({ id, data }) {
  const { team } = useSite();
  if (!team?.length) return null;
  return (
    <section id={id} className="page-container py-8 lg:py-10">
      <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} centered />
      <ul className={`mx-auto mt-7 grid gap-6 sm:grid-cols-2 ${team.length >= 3 ? 'lg:grid-cols-3' : 'max-w-3xl'}`}>
        {team.map((m) => (
          <li key={m.id} className="card lift tts-team-card flex flex-col items-center p-7 text-center">
            <div className="rounded-full border-[3px] border-ice p-1.5">
              {m.photo ? (
                <Picture media={m.photo} alt={m.photoAlt || `Photo of ${m.name}`} sizes="10rem" imgClassName="h-40 w-40 rounded-full object-cover object-top" />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid h-40 w-40 place-items-center rounded-full bg-ice font-[family-name:var(--font-heading)] text-5xl font-extrabold text-blue-strong"
                >
                  {initialsOf(m.name)}
                </span>
              )}
            </div>
            <h3 className="mt-5 text-xl font-extrabold">{m.name}</h3>
            {m.role ? <p className="mt-0.5 font-semibold text-blue-strong">{m.role}</p> : null}
            {m.bio ? <p className="mt-3 text-slate">{m.bio}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- Blocks for supporting pages ---------------- */

export function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1">
            {i > 0 ? <ChevronRight size={14} aria-hidden="true" /> : null}
            {item.to ? (
              <SmartLink to={item.to} className="inline-flex min-h-6 items-center py-0.5 font-medium underline-offset-2 hover:underline">
                {item.label}
              </SmartLink>
            ) : (
              <span aria-current="page" className="font-semibold text-navy">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({ id, data, headingTag: H = 'h1', crumbs }) {
  const design = usePageDesign();
  const crumbText = (crumbs ?? []).map(c => c.label).join(' ');
  const eyebrow = data.eyebrow && !isRedundantLabel(data.eyebrow, data.heading, crumbText) ? data.eyebrow : design.label;
  const reading = design.kind === 'article';
  const compact = design.kind === 'legal';
  return <header id={id} className={`page-header tts-inner-hero ${reading ? 'tts-reading-hero' : ''} ${compact ? 'tts-compact-hero' : ''}`}>
    <div className="page-container">
      {crumbs?.length ? <Breadcrumbs items={crumbs}/> : null}
      <div className={`tts-inner-hero-grid ${compact ? 'tts-hero-single' : ''}`}>
        <div className="tts-inner-hero-copy">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <H className="hero-title">{data.heading}</H>
          <span className="tts-brand-rule" aria-hidden="true"/>
          {data.intro ? <p className="tts-inner-intro">{data.intro}</p> : null}
          {reading && <p className="tts-article-meta">{design.article?.readingMinutes ? <><Icon name="clock" size={17}/> {design.article.readingMinutes} min read</> : null}{design.publishedAt && <time dateTime={design.publishedAt}>Published {new Intl.DateTimeFormat("en-GB",{dateStyle:"long",timeZone:"Asia/Karachi"}).format(new Date(design.publishedAt))}</time>}</p>}
          <HeroActions kind={design.kind}/>
          {design.kind === 'portfolio' ? <PortfolioHeroList/> : null}
        </div>
        {!compact && <div className="tts-inner-hero-visual">{reading && design.article?.cover ? <Picture media={design.article.cover} alt={design.article.cover.alt || ""} priority sizes="(min-width: 64rem) 34vw, 90vw" imgClassName="tts-article-hero-image"/> : data.image?.media ? <Picture media={data.image.media} alt={data.image.alt || ''} priority sizes="(min-width: 64rem) 34vw, 90vw" imgClassName="tts-article-hero-image"/> : design.slug === 'technology' ? <StackHeroVisual/> : design.kind === 'portfolio' ? <PortfolioHeroVisual/> : <ProductArt art={design.art} priority/>}</div>}
      </div>
    </div>
  </header>;
}

export function RichText({ id, data }) {
  const design = usePageDesign();
  if (!data.heading && !data.html) return null;
  const reading = design.kind === 'article' && id === 'article';
  return <section id={id} className={`page-container tts-content-section ${reading ? 'tts-reading-layout' : ''}`}>
    <div className={`tts-content-card ${reading ? 'tts-editorial-body' : ''}`}>
      {data.heading ? <h2 className="section-title">{data.heading}</h2> : null}
      {data.html ? <div className="rich-text" dangerouslySetInnerHTML={{__html:data.html}}/> : null}
    </div>
    {reading && <ReadingAside slug={design.slug}/>}
  </section>;
}

export function ImageText({ id, data }) {
  const media = data.image?.media;
  const design = usePageDesign();
  if (design.kind === 'article') return <section id={id} className="page-container tts-content-section tts-reading-layout"><div className="tts-content-card tts-editorial-body">{data.heading && <h2 className="section-title">{data.heading}</h2>}{media && <Picture media={media} alt={data.image.alt || media.alt} sizes="(min-width: 64rem) 55vw, 92vw" imgClassName="tts-editorial-cover"/>}{data.html && <div className="rich-text" dangerouslySetInnerHTML={{__html:data.html}}/>}</div><ReadingAside slug={design.slug}/></section>;
  return (
    <section id={id} className="page-container tts-content-section">
      <div className={`tts-content-card grid items-center gap-8 ${media ? 'lg:grid-cols-2' : ''}`}>
        <div className={media && data.imageSide === 'left' ? 'lg:order-2' : ''}>
          {data.heading ? <h2 className="section-title">{data.heading}</h2> : null}
          {data.html ? <div className="rich-text mt-4 text-[1.0625rem]" dangerouslySetInnerHTML={{ __html: data.html }} /> : null}
        </div>
        {media ? (
          <Picture
            media={media}
            alt={data.image.alt || media.alt}
            sizes="(min-width: 64rem) 38rem, 92vw"
            imgClassName="aspect-[1.65] w-full rounded-2xl object-cover shadow-[var(--shadow-lift)]"
          />
        ) : null}
      </div>
    </section>
  );
}

export function CtaBanner({ id, data }) {
  const site = useSite();
  if (!data.heading && !data.text) return null;
  const media = data.image?.media;
  if (media) {
    // Closing card: the last section on the page, overlapping the top of the footer.
    const showWork = isPublicLink(site, '/portfolio') && data.cta?.url !== '/portfolio';
    // Quick routes to the two free offers, when those pages are public and not already the main button.
    const quick = [['/free-consultation', 'Free consultation'], ['/free-website-audit', 'Free website audit']]
      .filter(([to]) => isPublicLink(site, to) && data.cta?.url !== to);
    return (
      <section id={id} data-cta-banner="" className="ctb">
        <div className="page-container">
          <div className="ctb-card">
            <span className="ctb-glow" aria-hidden="true" />
            <div className="ctb-copy">
              <p className="ctb-kicker"><i aria-hidden="true" />Start a project</p>
              {data.heading ? <h2 className="ctb-title">{data.heading}</h2> : null}
              {data.text ? <p className="ctb-text">{data.text}</p> : null}
              <div className="ctb-actions">
                {data.cta?.label && data.cta?.url ? (
                  <SmartLink to={data.cta.url} className="ft-btn ft-btn-light">{data.cta.label}<ArrowRight size={18} aria-hidden="true" /></SmartLink>
                ) : null}
                {showWork ? <SmartLink to="/portfolio" className="ft-btn ft-btn-ghost">View our work</SmartLink> : null}
              </div>
              {quick.length ? (
                <ul className="ctb-quick">
                  {quick.map(([to, label]) => <li key={to}><SmartLink to={to}>{label}<ArrowUpRight size={15} aria-hidden="true" /></SmartLink></li>)}
                </ul>
              ) : null}
            </div>
            <figure className="ctb-photo">
              <div className="ctb-photo-frame">
                <Picture media={media} alt={data.image.alt || media.alt} sizes="(min-width: 48rem) 44vw, 92vw" />
              </div>
              <figcaption className="ctb-chip" aria-hidden="true">
                <span className="ctb-chip-icon"><MessageCircle size={16} /></span>
                <span><b>Design · Development · Automation</b><small>One team, from first idea to launch</small></span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section id={id} data-cta-banner="" className="page-container py-8">
      <div
        className="tts-conversion-banner flex flex-col items-start justify-between gap-5 rounded-2xl px-6 py-8 text-white sm:px-10 md:flex-row md:items-center"
        style={{ background: 'var(--color-blue-strong)' }}
      >
        <div>
          {data.heading ? <h2 className="text-2xl font-extrabold sm:text-3xl">{data.heading}</h2> : null}
          {data.text ? <p className="mt-2 max-w-xl text-white/90">{data.text}</p> : null}
        </div>
        {data.cta?.label && data.cta?.url ? (
          <SmartLink to={data.cta.url} className="btn btn-light flex-none">
            {data.cta.label}
            <ArrowRight size={18} aria-hidden="true" />
          </SmartLink>
        ) : null}
      </div>
    </section>
  );
}

// Only verified, non-empty details from Settings are shown. With nothing configured the block is hidden.
export function ContactDetails({ id, data }) {
  const { contact, social } = useSite();
  const hire = social.filter((s) => HIRE_PLATFORMS.includes(s.platform));
  const others = social.filter((s) => !HIRE_PLATFORMS.includes(s.platform));
  const items = [];
  if (contact.email) items.push({ icon: Mail, label: 'Email', value: contact.email, href: `mailto:${contact.email}` });
  if (contact.phone) items.push({ icon: Phone, label: 'Phone', value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, '')}` });
  if (contact.whatsapp) items.push({ icon: Phone, label: 'WhatsApp', value: contact.whatsapp, href: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`, external: true });
  if (contact.location) items.push({ icon: MapPin, label: 'Location', value: contact.location });
  if (!items.length && !social.length) return null;
  return (
    <section id={id} className="page-container py-8">
      <SectionIntro heading={data.heading} intro={data.intro} />
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.label} className="card tts-contact-card flex items-center gap-3 p-4">
            <span className="icon-chip">
              <item.icon size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-slate">{item.label}</span>
              {item.href ? (
                <a
                  href={item.href}
                  {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="block break-words font-bold text-blue-strong underline underline-offset-2"
                >
                  {item.value}
                </a>
              ) : (
                <span className="block break-words font-bold">{item.value}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {hire.length ? (
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center sm:p-6">
          <div>
            <p className="font-[family-name:var(--font-heading)] text-lg font-extrabold">Prefer to hire through a freelance platform?</p>
            <p className="mt-1 text-slate">
              You can also work with us on {hire.map((s) => SOCIAL_LABELS[s.platform]).join(' or ')} — same team, with the platform’s secure payments.
            </p>
          </div>
          <div className="flex flex-none flex-wrap gap-3">
            {hire.map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me" className="btn btn-primary btn-sm">
                Hire us on {SOCIAL_LABELS[s.platform]}
                <ArrowRight size={16} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </div>
        </div>
      ) : null}
      {others.length ? (
        <div className="mt-6">
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-slate">Follow us</p>
          <ul className="mt-3 flex flex-wrap gap-3">
            {others.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer me" className="btn btn-outline btn-sm">
                  <SocialLogo platform={s.platform} size={18} />
                  {s.label || SOCIAL_LABELS[s.platform] || s.platform}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

export function ServicesDetail({ id, data }) {
  return <Services id={id} data={{...data,heading:data.heading || 'Explore our services'}}/>;
}
