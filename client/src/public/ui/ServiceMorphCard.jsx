import { useEffect, useRef, useState } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { artFor, priceLabel } from '../../../../shared/serviceCards.js';
import { cardSlotKey } from '../../../../shared/slotKeys.js';
import { useCardImage } from '../site.jsx';
import { SmartLink } from './SmartLink.jsx';
import { Picture } from './Picture.jsx';
import { SERVICE_ICONS } from './serviceIcons.js';
import { imageLayer } from './serviceImageLayers.js';
import '../sections/service-morph.css';

// Photo with a 4 × 3 grid of light tiles over it; on hover the tiles ripple across the picture.
// For the owner's 1600 × 960 illustrations, the floating card is also lifted off the picture.
const TILES = Array.from({ length: 12 }, (_, i) => i);
function MorphPhoto({ media, alt, layerKey }) {
  const layer = imageLayer(layerKey, media);
  return (
    <span className={`tsm-photo${layer ? ' is-layered' : ''}`}>
      <span className="tsm-media">
        <span className="tsm-fit" style={layer ? { '--ar': `${media.width} / ${media.height}` } : undefined}>
          <Picture media={media} alt={alt} sizes="(min-width: 64rem) 24vw, (min-width: 40rem) 46vw, 92vw" />
          {layer && (
            <span className="tsm-lift" aria-hidden="true" style={{ '--clip': layer.clip, '--origin': layer.origin, '--shift': layer.shift }}>
              <img src={media.url} alt="" width={media.width} height={media.height} loading="lazy" decoding="async" />
            </span>
          )}
        </span>
        <span className="tsm-tiles" aria-hidden="true">
          {TILES.map((i) => <span key={i} style={{ '--w': (i % 4) + Math.floor(i / 4) }} />)}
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

export function ServiceMorphCard({ service, index = 0 }) {
  const slotImage = useCardImage(service.image ? null : cardSlotKey('services', service.title));
  const image = service.image || slotImage;
  return (
    <MorphShell to={`/services/${service.slug}`} tone={index % 3 === 1 ? 'blue' : 'navy'} className={image ? 'has-image' : ''}>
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

export function ServiceHelpCard({ index = 0 }) {
  const image = useCardImage(HELP_CARD_SLOT);
  return (
    <MorphShell to="/contact" tone={index % 3 === 1 ? 'blue' : 'navy'} className={`tsm-help${image ? ' has-image' : ''}`}>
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
