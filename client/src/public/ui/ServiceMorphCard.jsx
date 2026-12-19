import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, MessageCircle } from 'lucide-react';
import { artFor, priceLabel } from '../../../../shared/serviceCards.js';
import { cardSlotKey } from '../../../../shared/slotKeys.js';
import { useCardImage } from '../site.jsx';
import { SmartLink } from './SmartLink.jsx';
import { Picture } from './Picture.jsx';
import { SERVICE_ICONS } from './serviceIcons.js';
import { imageLayer } from './serviceImageLayers.js';
import { CardGallery, serviceGallery } from './CardGallery.jsx';
import '../sections/service-morph.css';
import './service-photo-card.css';

// Service photo. Sizes ask for about twice the shown width so the small UI text stays sharp.
// For the owner's 1600 × 960 illustrations, the floating card is also lifted off the picture.
function MorphPhoto({ media, alt, layerKey }) {
  const layer = imageLayer(layerKey, media);
  return (
    <span className={`tsm-photo${layer ? ' is-layered' : ''}`}>
      <span className="tsm-media">
        <span className="tsm-fit" style={layer ? { '--ar': `${media.width} / ${media.height}` } : undefined}>
          <Picture media={media} alt={alt} sizes="(min-width: 64rem) 48vw, (min-width: 40rem) 92vw, 184vw" />
          {layer && (
            <span className="tsm-lift" aria-hidden="true" style={{ '--clip': layer.clip, '--origin': layer.origin, '--shift': layer.shift, '--ls': layer.scale }}>
              <img src={media.url} alt="" width={media.width} height={media.height} loading="lazy" decoding="async" />
            </span>
          )}
        </span>
      </span>
    </span>
  );
}

// Icon for services added later in the admin: pick by topic.
const ICON_FOR_ART = { software: 'custom-software-development', web: 'web-application-development', mobile: 'mobile-app-development', cloud: 'cloud-devops', ai: 'ai-automation', consult: 'it-consulting-support', store: 'ecommerce-development', seo: 'seo-services', audit: 'seo-services', marketing: 'digital-marketing' };
const GROUP_FOR_ART = { software: 'Development', web: 'Development', mobile: 'Development', cloud: 'Cloud & AI', ai: 'Cloud & AI', consult: 'Support', store: 'E-commerce', seo: 'Marketing', audit: 'Marketing', marketing: 'Marketing' };
const CONTENT = /reels|video|social-media|content/;

function serviceGroup(service) {
  if (CONTENT.test(service.slug || '')) return 'Content';
  return GROUP_FOR_ART[artFor(`${service.slug} ${service.title} ${service.icon || ''}`)] || 'Service';
}

export function ServiceIcon({ slug, topic, className = 'tsm-icon' }) {
  const body = SERVICE_ICONS[slug] || SERVICE_ICONS[ICON_FOR_ART[artFor(topic || slug)]] || SERVICE_ICONS['custom-software-development'];
  return <svg className={className} viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: body }} />;
}

// Touch screens have no hover: open the card nearest the middle of the screen instead.
function useTouchOpen(ref) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined' || !window.matchMedia?.('(hover: none)').matches) return;
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: '-38% 0px -38% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return active;
}

// Navy cards are shown open from the start; blue cards open on hover (or mid-screen on touch).
function MorphShell({ to, tone, className = '', children }) {
  const ref = useRef(null);
  const active = useTouchOpen(ref);
  return (
    <li ref={ref} className="tsm-item">
      <SmartLink to={to} className={`tsm-card tsm-${tone}${tone === 'navy' ? ' is-open' : ''}${active ? ' is-active' : ''} ${className}`}>{children}</SmartLink>
    </li>
  );
}

// Service with its own photo set: square photos on top that play on hover, text below.
function ServicePhotoCard({ service, images }) {
  return (
    <li className="tsm-item">
      <SmartLink to={`/services/${service.slug}`} className="tgc">
        <span className="tgc-media"><CardGallery images={images} alt={service.imageAlt || `${service.title} by TopTechSolutions`} host=".tgc" /></span>
        <span className="tgc-body">
          <span className="tgc-tag">{serviceGroup(service)}</span>
          <h3 className="tgc-title">{service.title}</h3>
          {service.summary && <span className="tgc-sum">{service.summary}</span>}
          <span className="tgc-btn">{priceLabel(service)} <ArrowRight size={16} aria-hidden="true" /></span>
        </span>
      </SmartLink>
    </li>
  );
}

export function ServiceMorphCard({ service, index = 0, tone }) {
  const images = serviceGallery(service.slug);
  if (images?.length) return <ServicePhotoCard service={service} images={images} />;
  return <ServiceMorphCardPlain service={service} index={index} tone={tone} />;
}

function ServiceMorphCardPlain({ service, index = 0, tone }) {
  const slotImage = useCardImage(service.image ? null : cardSlotKey('services', service.title));
  const image = service.image || slotImage;
  return (
    <MorphShell to={`/services/${service.slug}`} tone={tone || (index % 3 === 1 ? 'blue' : 'navy')} className={image ? 'has-image' : ''}>
      <span className="tsm-frame">
        <ServiceIcon slug={service.slug} topic={`${service.slug} ${service.title} ${service.icon || ''}`} />
        {image && <MorphPhoto media={image} alt={service.imageAlt || image.alt || ''} layerKey={service.slug} />}
      </span>
      <span className="tsm-body">
        <span className="tsm-tag">{serviceGroup(service)}</span>
        <h3 className="tsm-title">{service.title}</h3>
        {service.summary && <span className="tsm-sum">{service.summary}</span>}
      </span>
      <span className="tsm-btn">{priceLabel(service)} <ArrowRight size={16} aria-hidden="true" /></span>
    </MorphShell>
  );
}

// Last tile on the full services list, for visitors who are not sure what they need.
// Its image is uploaded as "services-find-the-right-service" (Admin → Bulk image upload).
export const HELP_CARD_SLOT = 'services-find-the-right-service';

export function ServiceHelpCard({ index = 0, tone, photo = true }) {
  const image = useCardImage(HELP_CARD_SLOT);
  if (photo) return (
    <li className="tsm-item">
      <SmartLink to="/contact" className="tgc tgc-help">
        <span className="tgc-media">
          {image ? <Picture media={image} alt="" sizes="400px" /> : <span className="tgc-help-art" aria-hidden="true"><MessageCircle size={56} strokeWidth={1.5} /></span>}
        </span>
        <span className="tgc-body">
          <span className="tgc-tag">Not sure?</span>
          <h3 className="tgc-title">Not sure which service you need?</h3>
          <span className="tgc-sum">Tell us about the problem and we’ll suggest where to start.</span>
          <span className="tgc-btn">Talk to us <ArrowRight size={16} aria-hidden="true" /></span>
        </span>
      </SmartLink>
    </li>
  );
  return (
    <MorphShell to="/contact" tone={tone || (index % 3 === 1 ? 'blue' : 'navy')} className={`tsm-help${image ? ' has-image' : ''}`}>
      <span className="tsm-frame">
        <MessageCircle className="tsm-icon tsm-icon-lucide" strokeWidth={1.6} aria-hidden="true" />
        {image && <MorphPhoto media={image} alt="" layerKey={HELP_CARD_SLOT} />}
      </span>
      <span className="tsm-body">
        <span className="tsm-tag">Not sure?</span>
        <h3 className="tsm-title">Not sure which service you need?</h3>
        <span className="tsm-sum">Tell us about the problem and we’ll suggest where to start.</span>
      </span>
      <span className="tsm-btn">Talk to us <ArrowRight size={16} aria-hidden="true" /></span>
    </MorphShell>
  );
}

export function ServiceMorphGrid({ services, withHelp = false }) {
  return (
    <ul className="tsm-grid" role="list">
      {services.map((s, i) => <ServiceMorphCard key={s.id ?? s.slug} service={s} index={i} />)}
      {withHelp && <ServiceHelpCard index={services.length} />}
    </ul>
  );
}

// Homepage: four cards at a time. The main services come first; numbered buttons slide the
// next four in. Swipe works on touch screens. Hidden pages are inert so keyboard and screen
// readers only reach the cards on screen.
export const HOME_FEATURED_SERVICES = ['web-application-development', 'mobile-app-development', 'custom-software-development', 'digital-marketing'];

export function ServiceMorphCarousel({ services, withHelp = false, featured = HOME_FEATURED_SERVICES, perPage = 4 }) {
  const ordered = [...featured.map((slug) => services.find((s) => s.slug === slug)).filter(Boolean), ...services.filter((s) => !featured.includes(s.slug))];
  // Within each page the 1st card is closed and the other three are open.
  const toneAt = (i) => (i % perPage === 0 ? 'blue' : 'navy');
  const items = ordered.map((s, i) => ({ key: s.id ?? s.slug, node: <ServiceMorphCard service={s} index={i} tone={toneAt(i)} /> }));
  if (withHelp) items.push({ key: 'help', node: <ServiceHelpCard index={ordered.length} tone={toneAt(ordered.length)} /> });
  const pages = [];
  for (let i = 0; i < items.length; i += perPage) pages.push(items.slice(i, i + perPage));
  const [page, setPage] = useState(0);
  const rootRef = useRef(null);
  const touch = useRef(null);
  const go = (n) => {
    const next = Math.max(0, Math.min(pages.length - 1, n));
    if (next === page) return;
    setPage(next);
    const top = rootRef.current?.getBoundingClientRect().top;
    if (top < 0) rootRef.current.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const onKey = (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(page + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(page - 1); } };
  const onTouchStart = (e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const t = e.changedTouches[0]; const dx = t.clientX - touch.current.x; const dy = t.clientY - touch.current.y; touch.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(page + (dx < 0 ? 1 : -1));
  };
  return (
    <div className="tsm-carousel" ref={rootRef}>
      <div className="tsm-viewport" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="tsm-track" style={{ '--page': page }}>
          {pages.map((group, pi) => (
            <ul key={pi} role="list" className={`tsm-grid tsm-page${pi === page ? ' is-current' : ''}`} aria-hidden={pi !== page} inert={pi !== page} aria-label={`Services ${pi + 1} of ${pages.length}`}>
              {group.map((it) => <Fragment key={it.key}>{it.node}</Fragment>)}
            </ul>
          ))}
        </div>
      </div>
      {pages.length > 1 && (
        <nav className="tsm-pager" aria-label="More services" onKeyDown={onKey}>
          <button type="button" className="tsm-pager-arrow" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous services"><ArrowLeft size={18} aria-hidden="true" /></button>
          {pages.map((_, pi) => (
            <button key={pi} type="button" className={`tsm-pager-num${pi === page ? ' is-current' : ''}`} onClick={() => go(pi)} aria-current={pi === page ? 'true' : undefined} aria-label={`Show services ${pi * perPage + 1}–${Math.min(items.length, (pi + 1) * perPage)}`}>{pi + 1}</button>
          ))}
          <button type="button" className="tsm-pager-arrow" onClick={() => go(page + 1)} disabled={page === pages.length - 1} aria-label="Next services"><ArrowRight size={18} aria-hidden="true" /></button>
        </nav>
      )}
    </div>
  );
}
