import { priceLabel, visibleServiceFaqs } from '../../../../shared/serviceCards.js';
import { serviceBreadcrumbs } from '../../../../shared/serviceArchitecture.js';
import { useSite } from '../site.jsx';
import { SmartLink as Link } from '../ui/SmartLink.jsx';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { Icon } from '../ui/Icon.jsx';
import { ProductArt, DetailNextSteps, serviceDesign } from '../ui/PageDesign.jsx';
import { Picture } from '../ui/Picture.jsx';
import { LaptopFrame } from '../ui/LaptopFrame.jsx';
import { Breadcrumbs, CtaBanner } from '../sections/more.jsx';

const QUOTE_CTA = {
  heading: 'Let’s Discuss Your Project',
  text: 'Tell us what you need, and we’ll get back to you with a tailored proposal.',
  cta: { label: 'Get a Free Quote', url: '/contact' },
};

// /portfolio/:slug — shows only what has actually been entered for the project.
export function ProjectView({ project }) {
  const hasCaseStudy = project.summary || project.sections.length > 0 || project.images.length > 0;
  return (
    <article className="tts-inner-page tts-page-project">
      <header className="page-header tts-inner-hero tts-project-hero">
        <div className="page-container tts-inner-hero-grid">
          <div>
            <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Portfolio', to: '/portfolio' }, { label: project.name }]} />
            {project.category ? <p className="eyebrow mt-4">{project.category}</p> : null}
            <h1 className="hero-title mt-1.5 !text-[clamp(2rem,3.2vw+1rem,3.1rem)]">{project.name}</h1>
            {project.summary ? <p className="mt-3 text-lg text-slate">{project.summary}</p> : null}
            {project.tags.length ? (
              <div className="mt-5"><h2 className="text-base font-bold">Languages &amp; tools</h2><ul className="mt-2 flex flex-wrap gap-2" aria-label="Technologies and tags">
                {project.tags.map((tag) => (
                  <li key={tag} className="rounded-full border border-line bg-white px-3 py-1 text-sm font-semibold">
                    {tag}
                  </li>
                ))}
              </ul></div>
            ) : null}
            {project.liveUrl ? (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-6">
                Visit live website
                <ExternalLink size={18} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            ) : null}
          </div>
          <LaptopFrame
            media={project.cover}
            alt={project.coverAlt || `Preview of the ${project.name} website`}
            title={project.name}
            priority
            sizes="(min-width: 64rem) 34rem, 90vw"
          />
        </div>
      </header>

      <div className="page-container tts-content-section">
        <div className="tts-reading-layout"><div className="tts-content-card">
          {project.sections.map((s, i) => (
            <section key={i} className="mb-8">
              {s.heading ? <h2 className="section-title">{s.heading}</h2> : null}
              <div className="rich-text mt-3 text-[1.0625rem]" dangerouslySetInnerHTML={{ __html: s.bodyHtml }} />
            </section>
          ))}
          {!project.sections.length ? <><h2 className="section-title">Project overview</h2><p className="mt-3 text-slate">{project.summary || (hasCaseStudy ? "Explore the published project images below." : "A detailed case study for this project is being prepared.")}</p></> : null}
        </div><DetailNextSteps title="Build something for your business"/></div>
        {project.images.length ? (
          <h2 className="section-title mt-10">Website screenshots</h2>
        ) : null}
        {project.images.length ? (
          <ul className="mt-5 grid gap-6 md:grid-cols-2">
            {project.images.map((img, i) => (
              <li key={i}>
                <figure>
                  <Picture
                    media={img.media}
                    alt={img.alt || img.media?.alt || ''}
                    sizes="(min-width: 48rem) 38rem, 92vw"
                    imgClassName="w-full rounded-2xl border border-line shadow-[var(--shadow-card)]"
                  />
                  {img.caption ? <figcaption className="mt-2 text-sm text-slate">{img.caption}</figcaption> : null}
                </figure>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-8">
          <Link
            to="/portfolio"
            className="inline-flex min-h-11 items-center gap-1.5 font-[family-name:var(--font-heading)] font-extrabold text-blue-strong underline-offset-4 hover:underline"
          >
            View all projects
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </p>
      </div>
      <CtaBanner id="cta" data={QUOTE_CTA} />
    </article>
  );
}

// /services/:slug
export function ServiceView({ service }) {
  const site=useSite();
  const visual = serviceDesign(service);
  return <article className="tts-inner-page tts-page-service">
    <header className="page-header tts-inner-hero"><div className="page-container">
      <Breadcrumbs items={[{label:'Home',to:'/'},...serviceBreadcrumbs(service,site).map((crumb,i,list)=>({label:crumb.name,...(i<list.length-1?{to:crumb.path}:{})}))]}/>
      <div className="tts-inner-hero-grid"><div className="tts-inner-hero-copy"><p className="eyebrow">Full-stack digital services</p><h1 className="hero-title">{service.title}</h1><span className="tts-brand-rule" aria-hidden="true"/>{(service.answerIntro || service.summary) && <p className="tts-inner-intro">{service.answerIntro || service.summary}</p>}<p className="tts-card-price">{priceLabel(service)}</p><div className="tts-inner-actions"><Link to="/free-consultation" className="btn btn-primary">Discuss your project <ArrowRight size={17}/></Link><Link to="/solutions" className="btn btn-outline">All services</Link></div></div>
      <div className={`tts-inner-hero-visual tts-service-tone-${visual?.tone ?? 1}`}>{service.image ? <Picture media={service.image} alt={service.imageAlt || service.image.alt || ''} priority sizes="(min-width: 64rem) 38vw, 90vw" imgClassName="tts-article-hero-image"/> : <ProductArt art={visual?.art || 'web'} priority/>}</div></div>
    </div></header>
    <section className="page-container tts-content-section tts-reading-layout"><div className="tts-content-card"><h2 className="section-title">Service overview</h2>{service.detailsHtml ? <div className="rich-text" dangerouslySetInnerHTML={{__html:service.detailsHtml}}/> : <p>{service.summary}</p>}{service.scopeText ? <div className="tts-feature-list"><h2>What may be included</h2><p className="whitespace-pre-line">{service.scopeText}</p></div> : service.scopeText === undefined && visual && <div className="tts-feature-list"><h2>Possible project scope</h2><p>Final deliverables are agreed during consultation.</p><ul>{visual.items.map(item=><li key={item}><Icon name="check" size={19}/>{item}</li>)}</ul></div>}{[{title:"Project process",text:service.processText},{title:"What affects the price?",text:service.priceFactors},{title:"What affects the timeline?",text:service.timelineFactors},{title:"Technology considerations",text:service.technologyText}].filter(s=>s.text).map(s=><div key={s.title} className="mt-6"><h2 className="text-xl font-bold mb-2">{s.title}</h2><p className="whitespace-pre-line">{s.text}</p></div>)}{service.updatedAt && <p className="mt-6 text-sm text-slate">Last updated: <time dateTime={service.updatedAt}>{new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(service.updatedAt))}</time></p>}</div><DetailNextSteps/></section>
    {visibleServiceFaqs(service).length>0 && <section className="page-container tts-content-section"><h2 className="section-title mb-4">Frequently asked questions</h2>{visibleServiceFaqs(service).map((f,i)=><details key={i} className="tts-content-card mb-3"><summary className="font-bold cursor-pointer">{f.question}</summary><p className="mt-3 whitespace-pre-line">{f.answer}</p></details>)}</section>}
    <CtaBanner id="cta" data={QUOTE_CTA}/>
  </article>;
}

export function NotFound() {
  return (
    <section className="page-container tts-error-state text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="hero-title mt-2">Page not found</h1>
      <p className="mx-auto mt-3 max-w-md text-lg text-slate">The page you are looking for does not exist or has been moved.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-primary">
          Back to home
        </Link>
        <Link to="/portfolio" className="btn btn-outline">
          View Portfolio
        </Link>
      </div>
    </section>
  );
}

export function LoadError({ onRetry }) {
  return (
    <section className="page-container tts-error-state text-center" role="alert">
      <h1 className="hero-title">This page could not be loaded</h1>
      <p className="mx-auto mt-3 max-w-md text-lg text-slate">Please check your connection and try again.</p>
      <button type="button" className="btn btn-primary mt-6" onClick={onRetry}>
        Try again
      </button>
    </section>
  );
}

// A solution overview is available even before a matching service record is published.
// The project scope is confirmed through the existing consultation / quotation workflow.
export function SolutionView({ solution }) {
  return <article className="tts-inner-page tts-page-solution">
    <header className="page-header tts-inner-hero"><div className="page-container"><Breadcrumbs items={[{label:'Home',to:'/'},{label:'Solutions',to:'/solutions'},{label:solution.title}]}/><div className="tts-inner-hero-grid"><div className="tts-inner-hero-copy"><p className="eyebrow">Tailored digital solutions</p><h1 className="hero-title">{solution.title}</h1><span className="tts-brand-rule" aria-hidden="true"/><p className="tts-inner-intro">{solution.summary}</p><div className="tts-inner-actions"><Link className="btn btn-primary" to="/free-consultation">Discuss your requirements <ArrowRight size={18}/></Link><Link className="btn btn-outline" to="/solutions">All solutions</Link></div></div><div className={`tts-inner-hero-visual tts-service-tone-${solution.tone ?? 1}`}><ProductArt art={solution.art}/></div></div></div></header>
    <section className="page-container tts-content-section"><h2 className="section-title">What your solution could include</h2><p className="mt-3 text-slate">We define the final features, scope and delivery plan with you during discovery.</p><div className="tts-solution-features">{solution.items.map((item,i)=><div key={item} className="tts-preview-tile tts-inner-tile"><div className="tts-tile-icon"><Icon name="check" size={26}/></div><small>0{i+1}</small><h3>{item}</h3></div>)}</div></section>
    <section className="page-container tts-content-section tts-reading-layout"><div className="tts-content-card"><h2 className="section-title">From requirements to delivery</h2><p className="mt-3 text-slate">Explore our development process and technology approach to understand how a solution is planned and built.</p><div className="tts-inner-actions"><Link className="btn btn-outline" to="/process">Development process <ArrowRight size={16}/></Link><Link className="btn btn-outline" to="/technology">Technology stack <ArrowRight size={16}/></Link></div></div><DetailNextSteps/></section>
    <CtaBanner id="cta" data={QUOTE_CTA}/>
  </article>;
}
