import { CardGallery } from '../ui/CardGallery.jsx';
import { CardThumbnail } from '../ui/CardThumbnail.jsx';
import { cardSlotKey } from '../../../../shared/slotKeys.js';

import { ArrowRight, ExternalLink, Laptop, Play } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Icon } from '../ui/Icon.jsx';
import { ToolLogo } from '../ui/BrandLogo.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { usePageDesign, ProductArt } from '../ui/PageDesign.jsx';
import { Picture } from '../ui/Picture.jsx';
import { ServiceMorphGrid } from '../ui/ServiceMorphCard.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
import { Comparison } from '../ui/Comparison.jsx';
import { LaptopFrame } from '../ui/LaptopFrame.jsx';
import { PortfolioShowcase } from '../ui/PortfolioShowcase.jsx';

// A small label that only repeats words already in the heading (e.g. "Blog" above "Latest From Our Blog") is hidden.
export function isRedundantLabel(label, ...texts) {
  const words = String(label || '')
    .toLowerCase()
    .match(/[a-z0-9]+/g);
  if (!words) return true;
  const hay = texts.join(' ').toLowerCase();
  return words.every((w) => new RegExp(`\\b${w}\\b`).test(hay));
}

export function SectionIntro({ eyebrow: rawEyebrow, heading, intro, centered = false, pill = false, headingTag: H = 'h2', className = '' }) {
  // v90: sections open with the heading itself; the small uppercase label above it is dropped.
  const eyebrow = rawEyebrow && pill && !isRedundantLabel(rawEyebrow, heading) ? rawEyebrow : '';
  if (!eyebrow && !heading && !intro) return null;
  return (
    <div className={`${centered ? 'mx-auto max-w-2xl text-center' : ''} ${className}`}>
      {eyebrow ? (
        centered ? (
          <p className="eyebrow flex items-center justify-center gap-3 before:h-0.5 before:w-6 before:rounded before:bg-blue after:h-0.5 after:w-6 after:rounded after:bg-blue">
            {eyebrow}
          </p>
        ) : (
          <p className={`eyebrow ${pill ? 'eyebrow-pill' : ''}`}>{eyebrow}</p>
        )
      ) : null}
      {heading ? <H className="section-title mt-1.5">{heading}</H> : null}
      {intro ? <p className="mt-2 text-[1.0625rem] text-slate">{intro}</p> : null}
    </div>
  );
}

/* Full-width background band. tone: light (default) | alt (soft blue) | dark (navy). */
export function Band({ id, tone, className = '', children, ...rest }) {
  const bg = tone === 'dark' ? 'band band-dark' : tone === 'alt' ? 'band band-alt' : '';
  return (
    <section id={id} className={`${bg} ${className}`} {...rest}>
      <div className="page-container">{children}</div>
    </section>
  );
}

/* Picture card: image on top, title, short text and an "Explore details" link. The whole card is clickable. */
export function ImageCard({ to, media, alt, title, text, icon, linkLabel = 'Explore details', headingTag: H = 'h3', tags = [], gallery = null }) {
  return (
    <li className="img-card group">
      {gallery ? <div className="img-card-media is-gallery"><CardGallery images={gallery} alt={title} host=".img-card" /></div> : <div className="img-card-media">
        {media ? (
          <Picture media={media} alt={alt ?? ''} sizes="(min-width: 64rem) 30vw, (min-width: 40rem) 46vw, 92vw" imgClassName="img-card-img" />
        ) : (
          <div className="img-card-fallback tts-image-fallback" aria-hidden="true">
            <CardThumbnail topic={`${title} ${icon || ""}`}/>
          </div>
        )}
        {tags.length ? <div className="tts-project-tags"><span>Built with / technologies</span><div>{tags.map(tag => <span key={tag}>{tag}</span>)}</div></div> : to ? <div className="tts-project-tags"><span>{title}</span><div><span>View project details</span></div></div> : null}
      </div>}
      <div className="flex flex-1 flex-col p-5 lg:p-6">
        <H className="text-xl font-extrabold leading-snug">
          {to ? (
            <SmartLink to={to} className="img-card-link">
              {title}
            </SmartLink>
          ) : (
            title
          )}
        </H>
        {text ? <p className="img-card-text mt-1.5">{text}</p> : null}
        {to ? (
          <span className="img-card-more mt-auto pt-4" aria-hidden="true">
            {linkLabel}
            <ArrowRight size={17} className="arrow-shift" />
          </span>
        ) : null}
      </div>
    </li>
  );
}

/* 2 — Hero */
export function Hero({ id, data, headingTag: H = 'h1' }) {
  const media = data.image?.media;
  const portrait = data.imageMode === 'portrait';
  const comparison = data.comparison?.enabled ? data.comparison : null;
  return (
    <section id={id} className="hero-screen relative isolate overflow-hidden">
      <div aria-hidden="true" className="hero-wash absolute inset-0 -z-20" />
      <div className={`page-container grid items-center gap-10 pb-14 pt-10 lg:gap-12 lg:pb-20 lg:pt-16 ${media ? 'lg:grid-cols-12' : ''}`}>
        <div className={media ? 'lg:col-span-6' : ''}>
          {data.eyebrow ? (
            <p className="eyebrow-pill inline-block font-[family-name:var(--font-heading)] text-[0.8125rem] font-extrabold leading-snug text-navy [text-wrap:balance] sm:text-sm">
              {data.eyebrow}
            </p>
          ) : null}
          <H className="hero-title mt-5">
            {data.titleLine}
            {data.titleAccent ? (
              <>
                {' '}
                <span className="block text-blue">{data.titleAccent}</span>
              </>
            ) : null}
          </H>
          <div className={`mt-6 grid gap-7 ${comparison ? 'sm:grid-cols-[minmax(0,1fr)_minmax(13rem,19rem)] sm:items-center' : ''}`}>
            <div>
              {data.paragraph ? <p className="max-w-[34rem] text-[1.0625rem] leading-relaxed text-slate sm:text-lg">{data.paragraph}</p> : null}
              <div className="mt-8 flex flex-wrap gap-3">
                {data.primaryCta?.label && data.primaryCta?.url ? (
                  <SmartLink to={data.primaryCta.url} className="btn btn-primary">
                    {data.primaryCta.label}
                    <ArrowRight size={18} aria-hidden="true" />
                  </SmartLink>
                ) : null}
                {data.secondaryCta?.label && data.secondaryCta?.url ? (
                  <SmartLink to={data.secondaryCta.url} className="btn btn-outline">
                    <Play size={18} aria-hidden="true" />
                    {data.secondaryCta.label}
                  </SmartLink>
                ) : null}
              </div>
            </div>
            {comparison ? (
              <Comparison
                beforeLabel={comparison.beforeLabel || 'Before'}
                afterLabel={comparison.afterLabel || 'After'}
                caption={comparison.caption}
                beforeImage={comparison.beforeImage}
                afterImage={comparison.afterImage}
              />
            ) : null}
          </div>
        </div>
        {media ? (
          <div className="lg:col-span-6">
            {portrait ? (
              <Picture
                media={media}
                alt={data.image.alt || media.alt}
                priority
                sizes="(min-width: 64rem) 38vw, 92vw"
                imgClassName="mx-auto max-h-[30rem] w-auto rounded-[2rem] object-contain"
              />
            ) : (
              <div className="hero-visual relative mx-auto max-w-[40rem]">
                {/* Entrance (once) → slow float (continuous) → frame that clips the hover zoom. */}
                <div className="hero-float relative">
                  <div className="hero-frame overflow-hidden rounded-[0.875rem] shadow-[0_12px_28px_rgb(9_38_71/13%)]">
                    <Picture
                      media={media}
                      alt={data.image.alt || media.alt}
                      priority
                      sizes="(min-width: 64rem) 38vw, 92vw"
                      imgClassName="hero-img aspect-[3/2] w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* 3 — Capabilities strip */
export function Capabilities({ id, data }) {
  const items = (data.items ?? []).filter((i) => i.title);
  if (!items.length) return null;
  return (
    <section id={id} aria-label="Capabilities" className="page-container relative z-10 pt-8 lg:pt-12">
      <ul
        className={`grid grid-cols-1 gap-x-4 gap-y-5 glass-panel rounded-[1.25rem] px-5 py-5 text-white min-[26rem]:grid-cols-2 ${items.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} lg:divide-x lg:divide-white/20 lg:px-2`}
      >
        {items.map((item, i) => (
          <li key={i} className="zoom-host flex items-center gap-3 lg:justify-center lg:px-4">
            <span className="zoom-icon flex-none text-white/90">
              <Icon name={item.icon} size={38} strokeWidth={1.9} />
            </span>
            <span>
              <span className="block font-[family-name:var(--font-heading)] font-extrabold leading-tight">{item.title}</span>
              {item.text ? <span className="block text-sm text-white/85">{item.text}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* 4 — Our Services */
// Compact, visual service catalogue, also used on industry detail pages.
export function Services({ id, data }) {
  const site = useSite();
  const services = site.services || [];
  if (!services.length) return null;
  return <Band id={id} tone={data.tone} className="tts-preview-band"><SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro}/><ServiceMorphGrid services={services} withHelp={isPublicLink(site,'/contact')}/></Band>;
}

/* 5 — Featured Projects */
export function Projects({ id, data }) {
  const site = useSite();
  const design = usePageDesign();
  // "Featured" shows featured projects, topped up to three with other published ones (those with a cover first).
  const featured = site.projects.filter((p) => p.featured);
  const others = site.projects.filter((p) => !p.featured).sort((x, y) => Number(Boolean(y.cover)) - Number(Boolean(x.cover)));
  const projects = data.mode === 'all' ? site.projects : [...featured, ...others].slice(0, Number(data.limit) || Math.max(3, featured.length));
  if (!projects.length) return null;
  if (design.kind === 'portfolio' && data.mode === 'all') return <PortfolioShowcase id={id} data={data} projects={projects} />;
  const hasIntro = data.eyebrow || data.heading || data.intro;
  const withCovers = projects.some((p) => p.cover);
  if (withCovers) {
    return (
      <Band id={id} tone={data.tone} className="py-12 lg:py-16">
        <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} centered />
        <ul className={`mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${design.kind === 'portfolio' ? 'tts-portfolio-grid' : ''}`}>
          {projects.map((p) => (
            <ImageCard
              key={p.id}
              to={`/portfolio/${p.slug}`}
              media={p.cover}
              alt={p.coverAlt || `Preview of the ${p.name} website`}
              title={p.name}
              text={p.summary || p.category}
              icon="monitor-code"
              tags={p.tags || []}
            />
          ))}
        </ul>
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
  return (
    <section id={id} className="page-container py-8 lg:py-10">
      {hasIntro || (data.cta?.label && data.cta?.url) ? (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro} />
          {data.cta?.label && data.cta?.url ? (
            <SmartLink to={data.cta.url} className="btn btn-primary">
              {data.cta.label}
              <ArrowRight size={18} aria-hidden="true" />
            </SmartLink>
          ) : null}
        </div>
      ) : null}
      <ul className={`grid gap-6 md:grid-cols-2 lg:grid-cols-3 ${hasIntro ? 'mt-6' : ''}`}>
        {projects.map((p) => (
          <li key={p.id} className="panel tts-project-card relative px-4 pb-4 pt-6">
            <div className="tts-project-fallback"><LaptopFrame media={p.cover} alt={p.coverAlt || `Preview of the ${p.name} website`} title={p.name} />{p.tags?.length ? <div className="tts-project-tags"><span>Built with / technologies</span><div>{p.tags.map(tag=><span key={tag}>{tag}</span>)}</div></div> : null}</div>
            <div className="mt-4 flex items-start justify-between gap-3 px-2">
              <div>
                <h3 className="text-lg font-extrabold">
                  <SmartLink to={`/portfolio/${p.slug}`} className="after:absolute after:inset-0 after:rounded-[1.25rem]">
                    {p.name}
                  </SmartLink>
                </h3>
                {p.category ? <p className="text-slate">{p.category}</p> : null}
              </div>
              {p.liveUrl ? (
                <a
                  href={p.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 grid h-11 w-11 flex-none place-items-center rounded-full text-navy hover:bg-ice"
                  aria-label={`Visit the live ${p.name} website (opens in a new tab)`}
                >
                  <ExternalLink size={22} aria-hidden="true" />
                </a>
              ) : (
                <ArrowRight size={22} className="mt-1 flex-none text-blue-strong" aria-hidden="true" />
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* 6 — Why Work With Me */
export function Differentiators({ id, data }) {
  const items = (data.items ?? []).filter(i=>i.title);
  return <section id={id} className="page-container tts-content-section"><SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro}/><ul className="tts-link-grid">{items.map((item,i)=><li key={i} className={`tts-preview-tile tts-inner-tile tts-tile-${i%4}`}><CardThumbnail media={item.image?.media} alt={item.image?.alt} topic={`${item.title} ${item.icon}`} slot={cardSlotKey('about', item.title)}/><h3>{item.title}</h3><p>{item.text}</p></li>)}</ul></section>;
}

/* 7 — How I Work */
export function Process({ id, data }) {
  const steps=(data.steps ?? []).filter(s=>s.title);
  if(!steps.length) return null;
  return <section id={id} className="page-container tts-content-section"><SectionIntro eyebrow={data.eyebrow} heading={data.heading} intro={data.intro}/><ol className="tts-roadmap tts-roadmap-detailed mt-8">{steps.map((step,i)=><li key={i}><div className="tts-roadmap-icon"><Icon name={step.icon || 'layers'} size={30}/></div><span className="tts-step-number">{String(i+1).padStart(2,'0')}</span><h3>{step.title}</h3>{step.text && <p>{step.text}</p>}<CardThumbnail media={step.image?.media} alt={step.image?.alt} topic={`${step.title} ${step.icon}`}/></li>)}</ol></section>;
}

/* 8 — Tools I Use */
export function Tools({ id, data }) {
  const { tools } = useSite();
  if (!tools.length) return null;
  if (data.tone === 'alt' || data.tone === 'dark') {
    return (
      <Band id={id} tone={data.tone} className="py-12 lg:py-16">
        <SectionIntro heading={data.heading || 'Our Technology Stack'} intro={data.intro} centered />
        <ul className="mt-9 grid grid-cols-2 gap-3 min-[30rem]:grid-cols-3 lg:grid-cols-5">
          {tools.map((t) => (
            <li key={t.id} className="tool-host tech-tile">
              <span className="zoom-icon">
                {t.logo ? (
                  <img src={t.logo.thumbUrl} alt="" width="36" height="36" loading="lazy" decoding="async" className="h-9 w-9 object-contain" />
                ) : (
                  <ToolLogo logoKey={t.logoKey} />
                )}
              </span>
              <span className="tool-label font-[family-name:var(--font-heading)] font-extrabold">{t.label}</span>
            </li>
          ))}
        </ul>
      </Band>
    );
  }
  return (
    <section id={id} className="page-container py-4 lg:py-6">
      <div className="panel grid gap-4 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)] lg:items-stretch">
        <div className="flex items-center gap-5 rounded-2xl border border-line bg-ice p-6 text-navy">
          <span className="grid h-16 w-16 flex-none place-items-center rounded-2xl bg-white text-blue-strong shadow-[var(--shadow-card)]">
            <Laptop size={34} strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-2xl font-extrabold">{data.heading || 'Tools I Use'}</h2>
            {data.intro ? <p className="mt-1 text-[0.9375rem] leading-snug text-slate">{data.intro}</p> : null}
          </div>
        </div>
        <ul className="grid grid-cols-4 gap-2.5 self-center sm:grid-cols-8 lg:grid-cols-4 xl:grid-cols-8">
          {tools.map((t) => (
            <li key={t.id} className="tool-host card flex flex-col items-center justify-center gap-2 px-1 py-3.5 text-center">
              <span className="zoom-icon">
                {t.logo ? (
                  <img src={t.logo.thumbUrl} alt="" width="36" height="36" loading="lazy" decoding="async" className="h-9 w-9 object-contain" />
                ) : (
                  <ToolLogo logoKey={t.logoKey} />
                )}
              </span>
              <span className="tool-label font-[family-name:var(--font-heading)] text-xs font-extrabold leading-tight">{t.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* 9 — About Me (compact) */
export function About({ id, data }) {
  const media = data.image?.media;
  const points=(data.points ?? []).filter(p=>p.text);
  return <section id={id} className="page-container tts-content-section"><div className="tts-company-story"><div className="tts-company-story-art">{media ? <Picture media={media} alt={data.image.alt || media.alt} sizes="(min-width: 64rem) 36vw, 90vw" imgClassName="tts-company-photo"/> : <ProductArt art="consult"/>}</div><div className="tts-company-story-copy"><SectionIntro eyebrow={data.eyebrow} heading={data.heading}/>{data.body && <p className="mt-4 whitespace-pre-line text-slate">{data.body}</p>}{points.length>0 && <ul className="tts-company-points">{points.map((p,i)=><li key={i}><Icon name="check" size={19}/><span>{p.title && <strong className="block">{p.title}</strong>}{p.text}</span></li>)}</ul>}{data.cta?.label && data.cta?.url && <SmartLink to={data.cta.url} className="btn btn-primary mt-6">{data.cta.label}<ArrowRight size={18}/></SmartLink>}</div></div></section>;
}
