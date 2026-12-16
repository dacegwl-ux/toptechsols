import { ArrowRight, ArrowUp, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSite } from '../site.jsx';
import { SmartLink } from '../ui/SmartLink.jsx';
import { SocialLogo } from '../ui/BrandLogo.jsx';
import { Brand } from './Header.jsx';
import { HIRE_PLATFORMS, SOCIAL_LABELS } from '../../../../shared/constants.js';

function ColumnHeading({ children }) {
  return <h2 className="footer-heading font-[family-name:var(--font-heading)] text-sm font-extrabold uppercase tracking-[0.12em] text-white">{children}</h2>;
}

function LinkColumn({ title, items }) {
  if (!items.length) return null;
  return (
    <nav aria-label={title}>
      <ColumnHeading>{title}</ColumnHeading>
      <ul className="mt-5 space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <SmartLink to={item.url} newTab={item.newTab} className="footer-link">
              <ArrowRight size={14} className="footer-link-arrow" aria-hidden="true" />
              <span>{item.label}</span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ContactItem({ icon: IconComponent, label, children }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 grid h-9 w-9 flex-none place-items-center rounded-lg bg-white/10 text-[#8CC4FF]">
        <IconComponent size={17} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wider text-white/60">{label}</span>
        <span className="block break-words text-white">{children}</span>
      </span>
    </li>
  );
}

// 12 — Footer: call to action, brand, links, services, verified contact/social details, legal.
// Social icons and contact details appear only once they have been verified in the admin area.
export function Footer() {
  const site = useSite();
  const { navigation, layout, social, contact, brand } = site;
  const year = new Date().getFullYear();
  const contactItems = [
    contact.email
      ? {
          icon: Mail,
          label: 'Email',
          node: (
            <a href={`mailto:${contact.email}`} className="footer-inline-link">
              {contact.email}
            </a>
          ),
        }
      : null,
    contact.phone
      ? {
          icon: Phone,
          label: 'Phone',
          node: (
            <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="footer-inline-link">
              {contact.phone}
            </a>
          ),
        }
      : null,
    contact.whatsapp
      ? {
          icon: MessageCircle,
          label: 'WhatsApp',
          node: (
            <a href={`https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="footer-inline-link">
              {contact.whatsapp}
            </a>
          ),
        }
      : null,
    contact.location ? { icon: MapPin, label: 'Location', node: contact.location } : null,
  ].filter(Boolean);

  return (
    <footer className="mt-16 bg-[#252525] text-white">
      {/* Call to action (hidden when the page already ends with its own call-to-action banner) */}
      <div className="footer-cta page-container pt-14">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-blue-strong px-6 py-8 sm:px-10 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-white">Have a project in mind?</p>
            <p className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-extrabold tracking-tight sm:text-3xl">Let’s Discuss Your Project</p>
            <p className="mt-2 max-w-xl text-white/90">Tell us what you need, and we’ll get back to you with a tailored proposal.</p>
          </div>
          <div className="flex flex-none flex-wrap gap-3">
            <SmartLink to="/contact" className="btn bg-white text-navy hover:bg-ice">
              Get a Free Quote
              <ArrowRight size={18} aria-hidden="true" />
            </SmartLink>
            <SmartLink to="/portfolio" className="btn border-white/60 text-white hover:bg-white/10">
              View Portfolio
            </SmartLink>
          </div>
        </div>
      </div>

      {/* Main columns */}
      <div className="page-container grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-12">
        <div className="col-span-2 lg:col-span-1">
          <SmartLink to="/" className="inline-block rounded-lg">
            <Brand light footer />
            <span className="sr-only"> — home</span>
          </SmartLink>
          {layout.footerBlurb ? <p className="mt-5 max-w-sm leading-relaxed text-white/75">{layout.footerBlurb}</p> : null}
          {site.seo?.internationalCoverage === true && <p className="mt-3 text-sm text-white/75">Project enquiries welcome from the United States and Europe.</p>}
          {social.length ? (
            <ul className="mt-6 flex flex-wrap gap-2.5" aria-label="Social media">
              {social.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    aria-label={`${s.label || SOCIAL_LABELS[s.platform] || s.platform} (opens in a new tab)`}
                    className="footer-social"
                  >
                    <SocialLogo platform={s.platform} size={19} />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <LinkColumn title="Quick Links" items={navigation.footer_quick} />
        <LinkColumn title="Services" items={navigation.footer_services} />
        <div className="col-span-2 lg:col-span-1">
          <ColumnHeading>{layout.footerConnectHeading || 'Let’s Connect'}</ColumnHeading>
          {contactItems.length ? (
            <ul className="mt-5 space-y-4">
              {contactItems.map((c) => (
                <ContactItem key={c.label} icon={c.icon} label={c.label}>
                  {c.node}
                </ContactItem>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-white/75">Tell us about your project and we’ll reply with a tailored proposal.</p>
          )}
          {social
            .filter((s) => HIRE_PLATFORMS.includes(s.platform))
            .map((s) => (
              <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me" className="footer-link mt-4 flex font-semibold text-white">
                <span>Hire us on {SOCIAL_LABELS[s.platform]}</span>
                <ArrowRight size={15} className="footer-cta-arrow" aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          <SmartLink to="/contact" className="footer-link mt-4 font-semibold text-white">
            <span>Send a quote request</span>
            <ArrowRight size={15} className="footer-cta-arrow" aria-hidden="true" />
          </SmartLink>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="page-container flex flex-col gap-3 py-5 text-sm text-white/70 md:flex-row md:items-center md:justify-between">
          <p>{layout.footerNote || `© ${year} ${brand.name}. All rights reserved.`}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {navigation.footer_legal.length ? (
              <ul className="flex flex-wrap gap-x-6">
                {navigation.footer_legal.map((item) => (
                  <li key={item.id}>
                    <SmartLink to={item.url} newTab={item.newTab} className="footer-inline-link inline-flex min-h-9 items-center">
                      {item.label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            ) : null}
            <a
              href="#main"
              className="footer-top"
              onClick={(e) => {
                if (typeof window !== 'undefined') {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  document.getElementById('main')?.focus({ preventScroll: true });
                }
              }}
            >
              Back to top
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10">
                <ArrowUp size={15} aria-hidden="true" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
