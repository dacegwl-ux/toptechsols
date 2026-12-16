import { ArrowRight, ArrowUp, ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useSite } from '../site.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { SocialLogo } from '../ui/BrandLogo.jsx';
import { Brand } from './Header.jsx';
import { HIRE_PLATFORMS, SOCIAL_LABELS } from '../../../../shared/constants.js';
import './footer.css';

function LinkColumn({ title, items, twoCol = false }) {
  if (!items.length) return null;
  return (
    <nav aria-label={title} className="ft-col">
      <h2 className="ft-heading">{title}</h2>
      <ul className={`ft-links${twoCol ? ' is-two' : ''}`}>
        {items.map((item) => (
          <li key={item.id}>
            <SmartLink to={item.url} newTab={item.newTab} className="ft-link">{item.label}</SmartLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// 12 — Footer: (call to action when the page has none), brand, links, services, verified
// contact/social details, legal, and a large faint wordmark. Social icons and contact details
// appear only once they have been verified in the admin area.
// The faint brand name rises from the bottom of the screen as the visitor reaches the end of the page.
function Wordmark({ name }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const left = Math.max(0, doc.scrollHeight - (window.scrollY + window.innerHeight));
      // Rises over the last stretch of scrolling and settles exactly at the end of the page.
      const range = Math.min(520, window.innerHeight * 0.6);
      const p = Math.min(1, Math.max(0, 1 - left / range));
      el.style.setProperty('--rise', p.toFixed(3));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
  }, []);
  return <div ref={ref} className="ft-wordmark" aria-hidden="true"><span>{name}</span></div>;
}

export function Footer() {
  const site = useSite();
  const { navigation, layout, social, contact, brand } = site;
  const year = new Date().getFullYear();
  const contactItems = [
    contact.email ? { icon: Mail, label: 'Email', value: contact.email, href: `mailto:${contact.email}` } : null,
    contact.phone ? { icon: Phone, label: 'Phone', value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, '')}` } : null,
    contact.whatsapp ? { icon: MessageCircle, label: 'WhatsApp', value: contact.whatsapp, href: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`, external: true } : null,
    contact.location ? { icon: MapPin, label: 'Location', value: contact.location } : null,
  ].filter(Boolean);
  const hire = social.filter((s) => HIRE_PLATFORMS.includes(s.platform));

  return (
    <footer className="ft">
      {/* Call to action (hidden when the page already ends with its own call-to-action banner) */}
      <div className="footer-cta page-container">
        <div className="ft-cta">
          <div>
            <p className="ft-cta-kicker">Have a project in mind?</p>
            <p className="ft-cta-title">Let’s discuss your project</p>
            <p className="ft-cta-text">Tell us what you need, and we’ll get back to you with a tailored proposal.</p>
          </div>
          <div className="ft-cta-actions">
            <SmartLink to="/contact" className="ft-btn ft-btn-light">Get a free quote <ArrowRight size={17} aria-hidden="true" /></SmartLink>
            <SmartLink to="/portfolio" className="ft-btn ft-btn-ghost">View portfolio</SmartLink>
          </div>
        </div>
      </div>

      <div className="page-container ft-main">
        <div className="ft-brand">
          <SmartLink to="/" className="ft-logo">
            <Brand light footer />
            <span className="sr-only"> — home</span>
          </SmartLink>
          {layout.footerBlurb ? <p className="ft-blurb">{layout.footerBlurb}</p> : null}
          {site.seo?.internationalCoverage === true && <p className="ft-note">Project enquiries welcome from the United States and Europe.</p>}
          {social.length ? (
            <ul className="ft-social" aria-label="Social media">
              {social.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer me" aria-label={`${s.label || SOCIAL_LABELS[s.platform] || s.platform} (opens in a new tab)`}>
                    <SocialLogo platform={s.platform} size={18} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <LinkColumn title="Quick links" items={navigation.footer_quick} twoCol />
        <LinkColumn title="Services" items={navigation.footer_services} />

        <div className="ft-col ft-connect">
          <h2 className="ft-heading">{layout.footerConnectHeading || 'Let’s connect'}</h2>
          <div className="ft-card">
            {contactItems.length ? (
              <ul className="ft-contact">
                {contactItems.map(({ icon: Icon, label, value, href, external }) => (
                  <li key={label}>
                    <span className="ft-contact-icon" aria-hidden="true"><Icon size={16} /></span>
                    <span>
                      <span className="ft-contact-label">{label}</span>
                      {href ? <a href={href} className="ft-contact-value" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{value}</a> : <span className="ft-contact-value">{value}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ft-card-text">Tell us about your project and we’ll reply with a tailored proposal.</p>
            )}
            <SmartLink to="/contact" className="ft-btn ft-btn-blue">Send a quote request <ArrowRight size={16} aria-hidden="true" /></SmartLink>
            {hire.map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me" className="ft-hire">
                Hire us on {SOCIAL_LABELS[s.platform]} <ArrowUpRight size={15} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="page-container ft-bottom">
        <p>{layout.footerNote || `© ${year} ${brand.name}. All rights reserved.`}</p>
        <div className="ft-bottom-links">
          {navigation.footer_legal.length ? (
            <ul>
              {navigation.footer_legal.map((item) => (
                <li key={item.id}><SmartLink to={item.url} newTab={item.newTab} className="ft-link">{item.label}</SmartLink></li>
              ))}
            </ul>
          ) : null}
          <a
            href="#main"
            className="ft-top"
            onClick={(e) => {
              if (typeof window !== 'undefined') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                document.getElementById('main')?.focus({ preventScroll: true });
              }
            }}
          >
            Back to top <span aria-hidden="true"><ArrowUp size={15} /></span>
          </a>
        </div>
      </div>

      <Wordmark name={brand.name} />
    </footer>
  );
}
