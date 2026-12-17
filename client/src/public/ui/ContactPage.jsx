import { ArrowRight, ArrowUpRight, CalendarCheck, FileText, Mail, MapPin, MessageCircle, Phone, ScanSearch, Send } from 'lucide-react';
import { m, useReducedMotion } from 'motion/react';
import { useSite } from '../site.jsx';
import { Icon } from './Icon.jsx';
import { SocialLogo } from './BrandLogo.jsx';
import { SmartLink } from './SmartLink.jsx';
import { QuoteForm } from './QuoteForm.jsx';
import { isPublicLink } from '../../../../shared/publicVisibility.js';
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

/* Header, left: the ways to start, as three linked rows. */
export function ContactHeroLinks() {
  const site = useSite();
  const reduce = useReducedMotion();
  const routes = [
    { to: '#quote', icon: FileText, title: 'Request a quote', text: 'Share your brief below' },
    { to: '/free-consultation', icon: CalendarCheck, title: 'Book a free consultation', text: 'Talk it through online' },
    { to: '/free-website-audit', icon: ScanSearch, title: 'Get a free website audit', text: 'See what to fix first' },
  ].filter((r) => r.to.startsWith('#') || isPublicLink(site, r.to));
  return (
    <ul className="cth-links">
      {routes.map((r, i) => (
        <m.li key={r.to} {...(reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: EASE, delay: 0.45 + i * 0.08 } })}>
          {r.to.startsWith('#') ? (
            <a href={r.to} className="cth-link is-main"><span className="cth-ic"><r.icon size={19} aria-hidden="true" /></span><span><strong>{r.title}</strong><small>{r.text}</small></span><ArrowRight size={17} className="cth-arrow" aria-hidden="true" /></a>
          ) : (
            <SmartLink to={r.to} className="cth-link"><span className="cth-ic"><r.icon size={19} aria-hidden="true" /></span><span><strong>{r.title}</strong><small>{r.text}</small></span><ArrowRight size={17} className="cth-arrow" aria-hidden="true" /></SmartLink>
          )}
        </m.li>
      ))}
    </ul>
  );
}

/* Header, right: a coded "new enquiry" card on the navy board, with the request moving through its stages. */
export function ContactHeroVisual() {
  const reduce = useReducedMotion();
  const stages = ['Brief received', 'Reviewed', 'Proposal sent'];
  const pop = (d) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, ease: EASE, delay: d } });
  return (
    <div className="cth" aria-hidden="true">
      <div className="cth-board">
        <m.div className="cth-mail" {...pop(0.2)}>
          <div className="cth-mail-bar"><i /><i /><i /><span>New project enquiry</span></div>
          <div className="cth-mail-body">
            <div className="cth-from"><b><Mail size={16} /></b><div><strong>Website for a growing business</strong><small>Project type · Budget · Launch date</small></div></div>
            <p className="cth-line w90" /><p className="cth-line w75" /><p className="cth-line w60" />
            <div className="cth-tags"><span>Web app</span><span>SEO</span><span>Hosting</span></div>
          </div>
        </m.div>
        <m.ol className="cth-stages" {...pop(0.55)}>
          {stages.map((s, i) => <li key={s} className={reduce ? 'is-done' : ''} style={{ '--d': `${0.9 + i * 0.55}s` }}><i />{s}</li>)}
        </m.ol>
        <m.div className="cth-reply" {...pop(1.1)}>
          <span><Send size={15} /></span>
          <div><strong>Tailored proposal</strong><small>Scope, timeline and quotation</small></div>
        </m.div>
      </div>
    </div>
  );
}

/* Contact details: verified channels as cards, then follow and freelance-platform links. */
export function ContactChannels({ id, data }) {
  const { contact, social } = useSite();
  const reduce = useReducedMotion();
  const items = contactItems(contact);
  const hire = social.filter((s) => HIRE_PLATFORMS.includes(s.platform));
  const others = social.filter((s) => !HIRE_PLATFORMS.includes(s.platform));
  if (!items.length && !social.length) return null;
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
      {others.length || hire.length ? (
        <m.div className="ctc-social" {...reveal(reduce, 0.1)}>
          {others.length ? (
            <div className="ctc-follow">
              <p>Follow us</p>
              <ul>
                {others.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer me" className="ctc-pill">
                      <SocialLogo platform={s.platform} size={18} />
                      {s.label || SOCIAL_LABELS[s.platform] || s.platform}
                      <ArrowUpRight size={14} aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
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

const QUOTE_POINTS = [
  { icon: 'shield-check', title: 'No Obligation', text: 'Get expert advice and a clear quote.' },
  { icon: 'layers', title: 'Tailored Solutions', text: 'A plan that fits your business goals.' },
  { icon: 'handshake', title: 'Direct Communication', text: 'Clear, quick and transparent process.' },
];
const QUOTE_STEPS = [
  ['Share your brief', 'What you need, your budget range and timing.'],
  ['We review it', 'We may ask a few questions to get the scope right.'],
  ['Get your proposal', 'A tailored plan with scope, timeline and quotation.'],
];

/* Quote request: navy panel with what to expect, and the form in a bordered card. */
export function QuoteSection({ id, data, preview }) {
  const { contact } = useSite();
  const reduce = useReducedMotion();
  const direct = contactItems(contact).filter((it) => it.href).slice(0, 2);
  return (
    <section id={id} className="page-container tts-content-section cq">
      <div className="cst">
        <m.aside className="cst-aside" {...reveal(reduce)}>
          <p className="cst-eyebrow"><i aria-hidden="true" />{data.eyebrow || 'Quote request'}</p>
          {data.heading ? <h2 className="cst-heading">{data.heading}</h2> : null}
          {data.intro ? <p className="cst-intro">{data.intro}</p> : null}
          <ul className="cq-points">
            {QUOTE_POINTS.map((p) => (
              <li key={p.title}><span aria-hidden="true"><Icon name={p.icon} size={18} /></span><div><strong>{p.title}</strong><small>{p.text}</small></div></li>
            ))}
          </ul>
          <div className="cst-how">
            <p className="cst-how-title">What happens next</p>
            <ol>
              {QUOTE_STEPS.map(([title, text], i) => (
                <li key={title}><b>{String(i + 1).padStart(2, '0')}</b><div><strong>{title}</strong><span>{text}</span></div></li>
              ))}
            </ol>
          </div>
          {direct.length ? (
            <div className="cq-direct">
              <p>Prefer to write directly?</p>
              {direct.map((it) => (
                <a key={it.key} href={it.href} {...(it.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}><it.icon size={16} aria-hidden="true" />{it.value}</a>
              ))}
            </div>
          ) : null}
        </m.aside>
        <m.div className="cst-panel" {...reveal(reduce, 0.12)}>
          <div className="cst-panel-head">
            <div>
              <p>Project brief</p>
              <h3>Tell us about your project</h3>
            </div>
            <span className="cst-badge">Free quote</span>
          </div>
          <div className="cst-form-wrap">
            <QuoteForm submitLabel={data.submitLabel || 'Get My Free Quote'} preview={preview} />
          </div>
        </m.div>
      </div>
    </section>
  );
}
