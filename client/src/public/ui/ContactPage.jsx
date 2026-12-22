import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { useSite } from '../site.jsx';
import { usePageDesign } from './PageDesign.jsx';
import { QuoteForm, whatsappHref } from './QuoteForm.jsx';
import { SocialLogo } from './BrandLogo.jsx';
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
  // WhatsApp is reached through the floating WhatsApp button and the service picker, not shown here.
  if (contact.phone) items.push({ key: 'phone', icon: Phone, label: 'Phone', value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, '')}`, action: 'Call us' });
  if (contact.location) items.push({ key: 'loc', icon: MapPin, label: 'Location', value: contact.location });
  return items;
}

/* Contact details: verified channels as cards, then follow and freelance-platform links. */
export function ContactChannels({ id, data }) {
  const { contact } = useSite();
  const reduce = useReducedMotion();
  const items = contactItems(contact);
  if (!items.length) return null;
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
    </section>
  );
}

/* Quote request: a navy "how it works" panel with a WhatsApp shortcut beside the form. On the
   contact page the page title above already says "Get a free quote", so the panel says how it works. */
export function QuoteSection({ id, data, preview }) {
  const design = usePageDesign();
  const reduce = useReducedMotion();
  const { contact = {} } = useSite();
  const onContact = design?.kind === 'contact';
  const wa = whatsappHref(contact.whatsapp);
  const steps = [
    ['Pick a service', 'Choose what you need from the list.'],
    ['Chat or leave your details', 'Message us on WhatsApp right away, or leave your name and number.'],
    ['Get a tailored proposal', 'We reply with a plan and quote for your project.'],
  ];
  return (
    <section id={id} className={`page-container tts-content-section cq${onContact ? ' is-contact' : ''}`}>
      <m.div className="cq-card cq-split" {...reveal(reduce)}>
        <aside className="cq-aside">
          <p className="cq-eyebrow">{onContact ? 'How it works' : 'Start a project'}</p>
          <h2>{onContact ? 'Start your project in minutes' : data.heading || 'Get a free quote'}</h2>
          <p className="cq-lead">{onContact ? 'No long forms. Tell us what you need and we’ll take it from there.' : data.intro || 'Tell us what you need, and we’ll get back to you with a tailored proposal.'}</p>
          <ol className="cq-steps">
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span className="cq-num" aria-hidden="true">{i + 1}</span>
                <span><strong>{title}</strong><span>{text}</span></span>
              </li>
            ))}
          </ol>
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="cq-wa">
              <SocialLogo platform="whatsapp" size={20} />
              Chat on WhatsApp
              <span className="sr-only"> (opens WhatsApp in a new tab)</span>
            </a>
          ) : null}
        </aside>
        <div className="cq-main">
          <QuoteForm submitLabel={data.submitLabel || 'Get My Free Quote'} preview={preview} />
        </div>
      </m.div>
    </section>
  );
}
