import { ArrowRight, ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { useSite } from '../site.jsx';
import { usePageDesign } from './PageDesign.jsx';
import { QuoteForm } from './QuoteForm.jsx';
import { HIRE_PLATFORMS, SOCIAL_LABELS } from '../../../../shared/constants.js';
import '../sections/consultation.css';
import './contact.css';

/*
  Contact page. Structure after 21st.dev contact sections (a channel grid above a split
  "info panel + form" layout), restyled in the site's navy, blue and red. Only verified
  contact details from the admin are shown; nothing here is filled in by default.
*/

const EASE = [0.22, 1, 0.36, 1];
const reveal = (reduce, d = 0) => (reduce ? {} : { initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.7, ease: EASE, delay: d } });

function contactItems(contact) {
  const items = [];
  if (contact.email) items.push({ key: 'email', icon: Mail, label: 'Email', value: contact.email, href: `mailto:${contact.email}`, action: 'Send an email' });
  if (contact.whatsapp) items.push({ key: 'wa', icon: MessageCircle, label: 'WhatsApp', value: contact.whatsapp, href: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`, external: true, action: 'Start a chat' });
  if (contact.phone) items.push({ key: 'phone', icon: Phone, label: 'Phone', value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, '')}`, action: 'Call us' });
  if (contact.location) items.push({ key: 'loc', icon: MapPin, label: 'Location', value: contact.location });
  return items;
}

/* Contact details: verified channels as cards, then follow and freelance-platform links. */
export function ContactChannels({ id, data }) {
  const { contact, social } = useSite();
  const reduce = useReducedMotion();
  const items = contactItems(contact);
  const hire = social.filter((s) => HIRE_PLATFORMS.includes(s.platform));
  if (!items.length && !hire.length) return null;
  return (
    <section id={id} className={`page-container ctc${items.length ? '' : ' is-slim'}`}>
      <m.div className={`ctc-head${items.length ? '' : ' sr-only'}`} {...reveal(reduce)}>
        <h2>{data.heading || 'Contact details'}</h2>
        {data.intro ? <p>{data.intro}</p> : null}
      </m.div>
      {items.length ? (
        <ul className="ctc-grid">
          {items.map((it, i) => {
            const inner = (
              <>
                <span className="ctc-ic"><it.icon size={22} aria-hidden="true" /></span>
                <span className="ctc-label">{it.label}</span>
                <span className="ctc-value">{it.value}</span>
                {it.action ? <span className="ctc-action">{it.action}<ArrowUpRight size={15} aria-hidden="true" /></span> : null}
              </>
            );
            return (
              <m.li key={it.key} {...reveal(reduce, i * 0.06)}>
                {it.href ? <a href={it.href} className="ctc-card" {...(it.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{inner}</a> : <div className="ctc-card">{inner}</div>}
              </m.li>
            );
          })}
        </ul>
      ) : null}
      {hire.length ? (
        <m.div className="ctc-social" {...reveal(reduce, 0.1)}>
          {hire.length ? (
            <div className="ctc-hire">
              <p>Prefer a freelance platform? Work with us on {hire.map((s) => SOCIAL_LABELS[s.platform]).join(' or ')}.</p>
              <div>
                {hire.map((s) => (
                  <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer me" className="ctc-pill is-dark">
                    Hire us on {SOCIAL_LABELS[s.platform]}<ArrowRight size={15} aria-hidden="true" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ))}
              </div>
            </div>
          ) : null}
        </m.div>
      ) : null}
    </section>
  );
}

/* Quote request: one clean form card with a single "Get a free quote" heading. On the contact
   page the page title above already says it, so the card skips its own heading there. */
export function QuoteSection({ id, data, preview }) {
  const design = usePageDesign();
  const reduce = useReducedMotion();
  const onContact = design?.kind === 'contact';
  return (
    <section id={id} className={`page-container tts-content-section cq${onContact ? ' is-contact' : ''}`}>
      <m.div className="cq-card" {...reveal(reduce)}>
        {onContact ? null : (
          <div className="cq-head">
            <h2>{data.heading || 'Get a free quote'}</h2>
            <p>{data.intro || 'Tell us what you need, and we’ll get back to you with a tailored proposal.'}</p>
          </div>
        )}
        <QuoteForm submitLabel={data.submitLabel || 'Get My Free Quote'} preview={preview} />
      </m.div>
    </section>
  );
}
