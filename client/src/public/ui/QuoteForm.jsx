import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ArrowRight, Check, CircleCheck, LoaderCircle, Mail, MessageSquareMore, Phone, ScanBarcode, Send, Ship, Smartphone, Store, TriangleAlert, User } from 'lucide-react';
import { useSite } from '../site.jsx';
import { Icon } from './Icon.jsx';
import { SocialLogo } from './BrandLogo.jsx';
import { QUICK_SERVICES } from '../../../../shared/constants.js';

// The validation library is loaded on first interaction with the form, keeping it out of the
// initial page load. The API validates every submission again with the same schema.
let quoteModule;
const loadQuoteModule = () => (quoteModule ??= import('../../../../shared/quote.js'));

const EMPTY = { fullName: '', email: '', phone: '', services: [], projectType: '', budgetRange: '', expectedLaunch: '', projectDetails: '', website: '' };

export const newKey = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;

export function FieldBox({ id, icon: IconComponent, label, required, optional, error, className = '', children }) {
  return (
    <div className={className}>
      <div className="field-box" data-invalid={error ? 'true' : undefined}>
        <IconComponent size={22} className="field-icon flex-none text-blue-strong" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <label htmlFor={id}>
            {label}
            {required ? (
              <span className="text-danger" aria-hidden="true">
                {' '}
                *
              </span>
            ) : null}
            {optional ? <span className="font-[family-name:var(--font-body)] font-normal text-slate"> (Optional)</span> : null}
          </label>
          {children}
        </div>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 flex items-start gap-1.5 text-sm font-medium text-danger">
          <TriangleAlert size={16} className="mt-0.5 flex-none" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

// The site's published services as choices (main services first), for the quote and consultation forms.
export function useServiceChoices() {
  const { services = [] } = useSite();
  return [...services.filter((sv) => !sv.parentServiceId), ...services.filter((sv) => sv.parentServiceId)].map((sv) => ({ title: sv.title, icon: sv.icon }));
}

const QUICK_ICONS = { store: Store, ship: Ship, scan: ScanBarcode, phone: Smartphone };

// WhatsApp chat link with the chosen service already in the message.
export function whatsappHref(number, service) {
  const digits = String(number || '').replace(/\D/g, '');
  if (!digits) return null;
  const text = service ? `Hello TopTechSolutions, I'm interested in ${service}. Could we discuss my requirements?` : 'Hello TopTechSolutions, I would like to discuss a project.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/*
  Service choice: four large tiles for the most requested services, the rest behind
  "See more services". Picking one immediately offers a WhatsApp chat about it, so the
  visitor does not have to fill in a form at all. One service at a time.
*/
export function ServicePicker({ id, step, label = 'What do you need?', hint = 'Tap a service to chat with us on WhatsApp instantly, or leave your details below.', choices, value, onChange, error }) {
  const { contact = {} } = useSite();
  const quickTitles = QUICK_SERVICES.map((q) => q.title);
  const more = [...choices.filter((c) => !quickTitles.includes(c.title)), { title: 'Other', icon: 'messages' }];
  const current = value[0] || '';
  const [open, setOpen] = useState(() => !!current && !quickTitles.includes(current));
  // Picking a service opens WhatsApp straight away with a short message about it; the choice also
  // stays selected for the form, and the panel below is a fallback if the new tab was blocked.
  const pick = (title) => {
    if (current === title) return onChange([]);
    onChange([title]);
    const href = whatsappHref(contact.whatsapp, title === 'Other' ? '' : title);
    if (href && typeof window !== 'undefined' && !window.__TTS_NO_WA__) {
      try { window.open(href, '_blank', 'noopener'); } catch { /* blocked: the panel link remains */ }
    }
  };
  const wa = whatsappHref(contact.whatsapp, current);
  const quickPicked = quickTitles.includes(current);
  const waPanel = current && wa ? (
    <div className="svq-wa" role="status">
      <p><strong>{current}</strong> — WhatsApp opens with your message. Didn’t open? Use the button.</p>
      <a href={wa} target="_blank" rel="noopener noreferrer" className="svq-wa-btn">
        <SocialLogo platform="whatsapp" size={22} />
        Chat on WhatsApp
        <span className="sr-only"> (opens WhatsApp in a new tab)</span>
      </a>
    </div>
  ) : null;
  return (
    <fieldset id={id} tabIndex={-1} className="svq" aria-describedby={error ? `${id}-error` : undefined} data-invalid={error ? 'true' : undefined}>
      <legend>{step ? <b className="q-step" aria-hidden="true">{step}</b> : null}<span>{label}</span><small>{hint}</small></legend>
      <div className="svq-quick">
        {QUICK_SERVICES.map((q, i) => {
          const Ic = QUICK_ICONS[q.icon] || Store;
          const on = current === q.title;
          return (
            <label key={q.title} className={`svq-tile svq-c${i + 1}${on ? ' is-on' : ''}`}>
              <input type="radio" name={`${id}-service`} value={q.title} checked={on} onChange={() => {}} onClick={() => pick(q.title)} />
              <span className="svq-tile-ic" aria-hidden="true">{on ? <Check size={30} strokeWidth={3} /> : <Ic size={34} strokeWidth={1.8} />}</span>
              <span className="svq-tile-title">{q.title}</span>
              <span className="svq-tile-text">{q.text}</span>
            </label>
          );
        })}
      </div>
      {quickPicked ? waPanel : null}
      <button type="button" className="svq-more-btn" aria-expanded={open} aria-controls={`${id}-more`} onClick={() => setOpen((o) => !o)}>
        {open ? 'Show fewer services' : 'See more services'}
        <ArrowRight size={17} aria-hidden="true" className={open ? 'is-open' : undefined} />
      </button>
      {open ? (
        <div id={`${id}-more`} className="svq-more">
          {more.map((c) => {
            const on = current === c.title;
            return (
              <label key={c.title} className={`svp-item${on ? ' is-on' : ''}`}>
                <input type="radio" name={`${id}-service`} value={c.title} checked={on} onChange={() => {}} onClick={() => pick(c.title)} />
                <span className="svp-ic" aria-hidden="true">{on ? <Check size={16} strokeWidth={3} /> : <Icon name={c.icon || 'layers'} size={16} />}</span>
                <span className="svp-label">{c.title}</span>
              </label>
            );
          })}
        </div>
      ) : null}
      {quickPicked ? null : waPanel}
      {error ? (
        <p id={`${id}-error`} className="mt-1 flex items-start gap-1.5 text-sm font-medium text-danger">
          <TriangleAlert size={16} className="mt-0.5 flex-none" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

// The Get a Free Quote form.
//  - Validated in the browser with the same Zod schema the API uses (the API check is authoritative).
//  - Honeypot + fill-time signal + Idempotency-Key (a double click or retry never creates two requests).
//  - On any failure the visitor's input is kept exactly as typed.
export function QuoteForm({ submitLabel = 'Get My Free Quote', preview = false }) {
  const site = useSite();
  const choices = useServiceChoices();
  const options = { ...site.quoteForm, serviceChoices: choices.map((c) => c.title) };
  const uid = useId();
  const id = (name) => `${uid}-${name}`;
  const location = useLocation();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [serverMessage, setServerMessage] = useState('');
  const startedAt = useRef(0);
  const idempotencyKey = useRef('');
  const summaryRef = useRef(null);
  const successRef = useRef(null);
  // Focus moves after React has rendered the summary / success panel (set → effect → focus).
  const [focusRequest, setFocusRequest] = useState(null);

  useEffect(() => {
    if (!focusRequest) return;
    (focusRequest.target === 'success' ? successRef : summaryRef).current?.focus();
  }, [focusRequest]);

  useEffect(() => {
    startedAt.current = Date.now();
    idempotencyKey.current = newKey();
    // Fetch the validation code once the browser is idle, so the first submit never waits for it.
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 1500));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    const handle = idle(() => loadQuoteModule());
    return () => cancel(handle);
  }, []);

  const set = (name) => (e) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const describe = (name) => ({
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `${id(name)}-error` : undefined,
  });

  async function onSubmit(e) {
    e.preventDefault();
    if (status === 'submitting') return;
    const { makeQuoteSchema, flattenZodErrors } = await loadQuoteModule();
    const parsed = makeQuoteSchema(options).safeParse(values);
    if (!parsed.success) {
      setErrors(flattenZodErrors(parsed.error));
      setStatus('idle');
      setServerMessage('');
      setFocusRequest({ target: 'summary', at: Date.now() });
      return;
    }
    setErrors({});
    if (preview) {
      setServerMessage('This is a preview: the form is not submitted from here.');
      setStatus('error');
      return;
    }
    setStatus('submitting');
    setServerMessage('');
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey.current },
        body: JSON.stringify({ ...values, elapsedMs: Date.now() - startedAt.current, sourcePath: location.pathname }),
      });
      const body = await res.json().catch(() => null);
      if (res.ok) {
        setStatus('success');
        setValues(EMPTY);
        idempotencyKey.current = newKey();
        startedAt.current = Date.now();
        setFocusRequest({ target: 'success', at: Date.now() });
        return;
      }
      if (res.status === 422 && body?.error?.details?.fields) {
        setErrors(body.error.details.fields);
        setStatus('idle');
        setFocusRequest({ target: 'summary', at: Date.now() });
        return;
      }
      setServerMessage(body?.error?.message || 'Your request could not be sent. Please try again.');
      setStatus('error');
    } catch {
      setServerMessage('Your request could not be sent. Please check your connection and try again — your details are still here.');
      setStatus('error');
    }
  }

  if (status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="flex h-full flex-col items-start justify-center gap-3 rounded-2xl border border-line bg-white p-6 outline-none sm:p-8"
      >
        <CircleCheck size={40} className="text-success" aria-hidden="true" />
        <h3 className="text-xl font-extrabold">Request received</h3>
        <p className="text-slate">{options.successMessage || 'Thank you — your request has been received.'}</p>
        <button type="button" className="btn btn-outline btn-sm mt-2" onClick={() => setStatus('idle')}>
          Send another request
        </button>
      </div>
    );
  }

  const errorList = Object.entries(errors).filter(([, message]) => message);
  const labels = {
    fullName: 'Your Name',
    email: 'Email',
    phone: 'Phone / WhatsApp',
    services: 'Service',
    projectDetails: 'Message',
  };

  return (
    <form onSubmit={onSubmit} onFocusCapture={loadQuoteModule} noValidate aria-label="Quote request form" className="grid gap-3 sm:grid-cols-2">
      {errorList.length ? (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-xl border border-danger/40 bg-[#fef3f2] p-4 text-sm outline-none sm:col-span-2">
          <p className="font-bold text-danger">Please fix {errorList.length === 1 ? 'this field' : `these ${errorList.length} fields`} and try again:</p>
          <ul className="mt-1 list-disc pl-5">
            {errorList.map(([name, message]) => (
              <li key={name}>
                <a href={`#${id(name)}`} className="font-semibold underline">
                  {labels[name] ?? 'Form'}
                </a>
                : {message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="sm:col-span-2">
        <ServicePicker
          id={id('services')}
          step="1"
          choices={choices}
          value={values.services}
          onChange={(list) => {
            setValues((v) => ({ ...v, services: list }));
            if (errors.services) setErrors((prev) => ({ ...prev, services: undefined }));
          }}
          error={errors.services}
        />
      </div>
      <p className="q-part sm:col-span-2"><b className="q-step" aria-hidden="true">2</b><span>Your details<small>Prefer a call back? Leave your name and number and we’ll get back to you.</small></span></p>
      <div className="q-details sm:col-span-2">
      <FieldBox id={id('fullName')} icon={User} label="Your Name" required error={errors.fullName} className="q-f q-f-name">
        <input
          id={id('fullName')}
          name="fullName"
          type="text"
          autoComplete="name"
          required
          maxLength={150}
          placeholder="e.g. Muhammad Ali"
          value={values.fullName}
          onChange={set('fullName')}
          {...describe('fullName')}
        />
      </FieldBox>
      <FieldBox id={id('phone')} icon={Phone} label="Phone / WhatsApp" error={errors.phone} className="q-f q-f-phone">
        <input
          id={id('phone')}
          name="phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          maxLength={30}
          placeholder="e.g. +92 300 1234567"
          value={values.phone}
          onChange={set('phone')}
          {...describe('phone')}
        />
      </FieldBox>
      <FieldBox id={id('email')} icon={Mail} label="Email" error={errors.email} className="q-f q-f-email sm:col-span-2">
        <input
          id={id('email')}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          maxLength={255}
          placeholder="e.g. ali@email.com"
          value={values.email}
          onChange={set('email')}
          {...describe('email')}
        />
      </FieldBox>
      <FieldBox id={id('projectDetails')} icon={MessageSquareMore} label="Message" optional error={errors.projectDetails} className="q-f q-f-msg sm:col-span-2">
        <textarea
          id={id('projectDetails')}
          name="projectDetails"
          rows={3}
          maxLength={5000}
          placeholder="A line or two about what you need"
          value={values.projectDetails}
          onChange={set('projectDetails')}
          className="resize-y"
          {...describe('projectDetails')}
        />
      </FieldBox>
      </div>

      {/* Honeypot: hidden from people and assistive technology; bots that fill it are flagged as spam. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor={id('website')}>Leave this field empty</label>
        <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
      </div>

      {status === 'error' && serverMessage ? (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-danger/40 bg-[#fef3f2] p-3 text-sm font-medium text-danger sm:col-span-2">
          <TriangleAlert size={18} className="mt-0.5 flex-none" aria-hidden="true" />
          {serverMessage}
        </p>
      ) : null}

      <div className="mt-1 flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate">
          <span className="text-danger" aria-hidden="true">
            *
          </span>{' '}
          Required. Give us an email or a phone / WhatsApp number. {options.privacyNote ? `${options.privacyNote} ` : ''}See the{' '}
          <Link to="/privacy" className="font-semibold text-blue-strong underline underline-offset-2">
            Privacy Notice
          </Link>
          .
        </p>
        <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status === 'submitting'}>
          {status === 'submitting' ? <LoaderCircle size={20} className="animate-spin" aria-hidden="true" /> : <Send size={20} aria-hidden="true" />}
          {status === 'submitting' ? 'Sending…' : submitLabel}
          {status === 'submitting' ? null : <ArrowRight size={18} aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
