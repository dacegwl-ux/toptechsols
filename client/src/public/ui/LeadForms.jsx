import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CircleAlert,
  CircleCheck,
  CircleX,
  ExternalLink,
  Globe,
  LoaderCircle,
  Mail,
  MessageSquareMore,
  Phone,
  Search,
  Send,
  Target,
  TriangleAlert,
  User,
} from 'lucide-react';
import { useSite } from '../site.jsx';
import { Icon } from './Icon.jsx';
import { FieldBox, ServicePicker, newKey, useServiceChoices } from './QuoteForm.jsx';

let leadsModule;
const loadLeads = () => (leadsModule ??= Promise.all([import('../../../../shared/leads.js'), import('../../../../shared/quote.js')]));

/* ------------------------------------------------------------------ */
/* Shared submit logic: validation, honeypot, fill time, idempotency    */
/* ------------------------------------------------------------------ */
function useLeadForm({ endpoint, empty, schema, preview, extraBody }) {
  const location = useLocation();
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverMessage, setServerMessage] = useState('');
  const startedAt = useRef(0);
  const key = useRef('');
  const summaryRef = useRef(null);
  const successRef = useRef(null);
  const [focus, setFocus] = useState(null);

  useEffect(() => {
    if (focus) (focus.target === 'success' ? successRef : summaryRef).current?.focus();
  }, [focus]);
  useEffect(() => {
    startedAt.current = Date.now();
    key.current = newKey();
  }, []);

  const set = (name) => (e) => {
    const value = e.target.value;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  async function submit(e) {
    e.preventDefault();
    if (status === 'submitting') return;
    const [leads, quote] = await loadLeads();
    const parsed = schema(leads).safeParse(values);
    if (!parsed.success) {
      setErrors(quote.flattenZodErrors(parsed.error));
      setFocus({ target: 'summary', at: Date.now() });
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
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key.current },
        body: JSON.stringify({ ...values, ...(extraBody?.() ?? {}), elapsedMs: Date.now() - startedAt.current, sourcePath: location.pathname }),
      });
      const body = await res.json().catch(() => null);
      if (res.ok) {
        setStatus('success');
        setValues(empty);
        key.current = newKey();
        startedAt.current = Date.now();
        setFocus({ target: 'success', at: Date.now() });
        return;
      }
      if (res.status === 422 && body?.error?.details?.fields) {
        setErrors(body.error.details.fields);
        setStatus('idle');
        setFocus({ target: 'summary', at: Date.now() });
        return;
      }
      setServerMessage(body?.error?.message || 'Your request could not be sent. Please try again.');
      setStatus('error');
    } catch {
      setServerMessage('Your request could not be sent. Please check your connection and try again — your details are still here.');
      setStatus('error');
    }
  }

  return { values, setValues, set, errors, setErrors, status, setStatus, serverMessage, submit, summaryRef, successRef };
}

function ErrorSummary({ errors, labels, id, summaryRef }) {
  const list = Object.entries(errors).filter(([, m]) => m);
  if (!list.length) return null;
  return (
    <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-xl border border-danger/40 bg-[#fef3f2] p-4 text-sm outline-none sm:col-span-2">
      <p className="font-bold text-danger">Please fix {list.length === 1 ? 'this field' : `these ${list.length} fields`} and try again:</p>
      <ul className="mt-1 list-disc pl-5">
        {list.map(([name, message]) => (
          <li key={name}>
            <a href={`#${id(name)}`} className="font-semibold underline">
              {labels[name] ?? 'Form'}
            </a>
            : {message}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Success({ successRef, title, message, onReset, resetLabel }) {
  return (
    <div ref={successRef} tabIndex={-1} role="status" className="flex flex-col items-start gap-3 rounded-2xl border border-line bg-white p-6 outline-none sm:p-8">
      <CircleCheck size={40} className="text-success" aria-hidden="true" />
      <h3 className="text-xl font-extrabold">{title}</h3>
      <p className="text-slate">{message}</p>
      <button type="button" className="btn btn-outline btn-sm mt-2" onClick={onReset}>
        {resetLabel}
      </button>
    </div>
  );
}

function FormFooter({ status, serverMessage, submitLabel, privacyNote }) {
  return (
    <>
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
          Required. {privacyNote ? `${privacyNote} ` : ''}See the{' '}
          <Link to="/privacy" className="font-semibold text-blue-strong underline underline-offset-2">
            Privacy Notice
          </Link>
          .
        </p>
        <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status === 'submitting'}>
          {status === 'submitting' ? <LoaderCircle size={20} className="animate-spin" aria-hidden="true" /> : <Send size={20} aria-hidden="true" />}
          {status === 'submitting' ? 'Sending…' : submitLabel}
        </button>
      </div>
    </>
  );
}

function Honeypot({ id, value, onChange }) {
  return (
    <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
      <label htmlFor={id}>Leave this field empty</label>
      <input id={id} name="website" type="text" tabIndex={-1} autoComplete="off" value={value} onChange={onChange} />
    </div>
  );
}

const describe = (errors, id) => (name) => ({
  'aria-invalid': errors[name] ? 'true' : undefined,
  'aria-describedby': errors[name] ? `${id(name)}-error` : undefined,
});

function ContactFields({ id, f, d }) {
  return (
    <>
      <FieldBox id={id('fullName')} icon={User} label="Your Name" required error={f.errors.fullName}>
        <input
          id={id('fullName')}
          name="fullName"
          autoComplete="name"
          maxLength={150}
          placeholder="e.g. Muhammad Ali"
          value={f.values.fullName}
          onChange={f.set('fullName')}
          {...d('fullName')}
        />
      </FieldBox>
      <FieldBox id={id('email')} icon={Mail} label="Email Address" required error={f.errors.email}>
        <input
          id={id('email')}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={255}
          placeholder="e.g. ali@email.com"
          value={f.values.email}
          onChange={f.set('email')}
          {...d('email')}
        />
      </FieldBox>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Free website audit — manual review request                           */
/* ------------------------------------------------------------------ */
const AUDIT_EMPTY = { fullName: '', email: '', phone: '', websiteUrl: '', goal: '', notes: '', website: '' };

export function AuditRequestForm({ prefillUrl = '', check = null, preview = false, submitLabel = 'Request My Free Audit' }) {
  const site = useSite();
  const options = site.leads;
  const uid = useId();
  const id = (n) => `${uid}-${n}`;
  const f = useLeadForm({
    endpoint: '/api/leads/audit',
    empty: AUDIT_EMPTY,
    schema: (L) => L.makeAuditSchema(options),
    preview,
    extraBody: () => (check ? { check: { score: check.score, failed: check.checks.filter((c) => c.status !== 'pass').map((c) => c.label) } } : {}),
  });
  const d = describe(f.errors, id);
  const { setValues } = f;
  useEffect(() => {
    if (prefillUrl) setValues((v) => ({ ...v, websiteUrl: prefillUrl }));
  }, [prefillUrl, setValues]);

  if (f.status === 'success') {
    return (
      <Success
        successRef={f.successRef}
        title="Audit request received"
        message={
          options.auditSuccessMessage ||
          `Thank you — we'll review your website by hand and email your free audit within ${options.auditTurnaroundDays} business day${options.auditTurnaroundDays === 1 ? '' : 's'}.`
        }
        onReset={() => f.setStatus('idle')}
        resetLabel="Request another audit"
      />
    );
  }

  return (
    <form onSubmit={f.submit} onFocusCapture={loadLeads} noValidate aria-label="Free website audit request" className="grid gap-3 sm:grid-cols-2">
      <ErrorSummary
        errors={f.errors}
        id={id}
        summaryRef={f.summaryRef}
        labels={{ fullName: 'Your Name', email: 'Email Address', phone: 'Phone / WhatsApp', websiteUrl: 'Website Address', goal: 'Main Goal', notes: 'Notes' }}
      />
      <ContactFields id={id} f={f} d={d} />
      <FieldBox id={id('websiteUrl')} icon={Globe} label="Website Address" required error={f.errors.websiteUrl}>
        <input
          id={id('websiteUrl')}
          name="websiteUrl"
          inputMode="url"
          autoComplete="url"
          maxLength={1024}
          placeholder="e.g. yourbusiness.com"
          value={f.values.websiteUrl}
          onChange={f.set('websiteUrl')}
          {...d('websiteUrl')}
        />
      </FieldBox>
      <FieldBox id={id('phone')} icon={Phone} label="Phone / WhatsApp" optional error={f.errors.phone}>
        <input
          id={id('phone')}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={30}
          placeholder="e.g. +92 300 1234567"
          value={f.values.phone}
          onChange={f.set('phone')}
          {...d('phone')}
        />
      </FieldBox>
      <FieldBox id={id('goal')} icon={Target} label="Main Goal" required error={f.errors.goal} className="sm:col-span-2">
        <select id={id('goal')} name="goal" value={f.values.goal} onChange={f.set('goal')} {...d('goal')}>
          <option value="">What should the audit focus on?</option>
          {options.auditGoals.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </FieldBox>
      <FieldBox id={id('notes')} icon={MessageSquareMore} label="Anything we should know?" optional error={f.errors.notes} className="sm:col-span-2">
        <textarea
          id={id('notes')}
          name="notes"
          rows={3}
          maxLength={2000}
          placeholder="e.g. We get visitors but few enquiries, or our site is slow on phones…"
          value={f.values.notes}
          onChange={f.set('notes')}
          className="resize-y"
          {...d('notes')}
        />
      </FieldBox>
      <Honeypot id={id('website')} value={f.values.website} onChange={f.set('website')} />
      <FormFooter status={f.status} serverMessage={f.serverMessage} submitLabel={submitLabel} privacyNote={site.quoteForm.privacyNote} />
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Instant website check (automatic) + manual audit request             */
/* ------------------------------------------------------------------ */
const STATUS_ICON = {
  pass: { Icon: CircleCheck, cls: 'text-success', label: 'Passed' },
  warn: { Icon: CircleAlert, cls: 'text-warning', label: 'Needs attention' },
  fail: { Icon: CircleX, cls: 'text-danger', label: 'Problem' },
};

function ScoreRing({ score, grade }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const color = score >= 85 ? 'var(--color-success)' : score >= 60 ? '#b54708' : 'var(--color-danger)';
  return (
    <div className="relative grid h-36 w-36 flex-none place-items-center">
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="var(--color-line)" strokeWidth="10" />
        <circle cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(score / 100) * c} ${c}`} />
      </svg>
      <div className="text-center">
        <p className="font-[family-name:var(--font-heading)] text-4xl font-extrabold leading-none">{score}</p>
        <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate">{grade}</p>
      </div>
    </div>
  );
}

export function WebsiteAudit({ preview = false }) {
  const uid = useId();
  const [url, setUrl] = useState('');
  const [state, setState] = useState({ status: 'idle', result: null, message: '' });
  const resultRef = useRef(null);
  const requestRef = useRef(null);

  useEffect(() => {
    if (state.status === 'done' || state.status === 'error') resultRef.current?.focus();
  }, [state.status]);

  async function run(e) {
    e.preventDefault();
    if (!url.trim()) {
      setState({ status: 'error', result: null, message: 'Enter your website address, for example example.com.' });
      return;
    }
    if (preview) {
      setState({ status: 'error', result: null, message: 'This is a preview: the check does not run from here.' });
      return;
    }
    setState({ status: 'checking', result: null, message: '' });
    try {
      const res = await fetch('/api/site-check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
      const body = await res.json().catch(() => null);
      if (res.ok) setState({ status: 'done', result: body.data, message: '' });
      else setState({ status: 'error', result: null, message: body?.error?.message || 'The website could not be checked. Please try again.' });
    } catch {
      setState({ status: 'error', result: null, message: 'The check could not run. Please check your connection and try again.' });
    }
  }

  const result = state.result;
  const order = { fail: 0, warn: 1, pass: 2 };
  const checks = result ? [...result.checks].sort((a, b) => order[a.status] - order[b.status]) : [];
  const issues = checks.filter((c) => c.status !== 'pass').length;

  return (
    <div className="grid gap-8">
      {/* Option 1 — instant automatic check */}
      <div className="panel p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="icon-chip !h-11 !w-11">
            <Search size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">1. Instant check — free, in about 10 seconds</h2>
            <p className="mt-1 text-slate">We scan your homepage for speed, Google basics, mobile setup and security. Nothing is stored.</p>
          </div>
        </div>
        <form onSubmit={run} className="mt-5 flex flex-col gap-3 sm:flex-row" noValidate>
          <label htmlFor={`${uid}-url`} className="sr-only">
            Website address
          </label>
          <input
            id={`${uid}-url`}
            inputMode="url"
            autoComplete="url"
            maxLength={1024}
            placeholder="yourbusiness.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="min-h-12 flex-1 rounded-lg border border-line bg-white px-4 text-base outline-none focus:border-blue-strong focus:ring-2 focus:ring-blue/30"
          />
          <button type="submit" className="btn btn-primary" disabled={state.status === 'checking'}>
            {state.status === 'checking' ? <LoaderCircle size={20} className="animate-spin" aria-hidden="true" /> : <Search size={20} aria-hidden="true" />}
            {state.status === 'checking' ? 'Checking…' : 'Check My Website'}
          </button>
        </form>

        <div aria-live="polite">
          {state.status === 'error' ? (
            <p
              ref={resultRef}
              tabIndex={-1}
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-danger/40 bg-[#fef3f2] p-3 text-sm font-medium text-danger outline-none"
            >
              <TriangleAlert size={18} className="mt-0.5 flex-none" aria-hidden="true" />
              {state.message}
            </p>
          ) : null}
          {result ? (
            <div ref={resultRef} tabIndex={-1} className="mt-6 outline-none">
              <div className="flex flex-col items-start gap-5 rounded-2xl bg-ice p-5 sm:flex-row sm:items-center">
                <ScoreRing score={result.score} grade={result.grade} />
                <div>
                  <h3 className="text-xl font-extrabold">Your website scored {result.score} / 100</h3>
                  <p className="mt-1 break-all text-sm text-slate">{result.url}</p>
                  <p className="mt-2 text-slate">
                    {issues ? `We found ${issues} thing${issues === 1 ? '' : 's'} to improve.` : 'Great — every basic check passed.'} An instant check only sees the basics. Request
                    the free manual audit below for a full review with a clear action plan.
                  </p>
                  <button type="button" className="btn btn-primary btn-sm mt-3" onClick={() => requestRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                    Get the full manual audit
                    <ArrowRight size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <ul className="mt-5 grid gap-2.5 md:grid-cols-2">
                {checks.map((c) => {
                  const s = STATUS_ICON[c.status];
                  return (
                    <li key={c.id} className="flex items-start gap-3 rounded-xl border border-line bg-white p-3.5">
                      <s.Icon size={22} className={`mt-0.5 flex-none ${s.cls}`} aria-label={s.label} />
                      <div className="min-w-0">
                        <p className="font-bold">{c.label}</p>
                        <p className="break-words text-sm text-slate">{c.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      {/* Option 2 — full manual audit by a person */}
      <div ref={requestRef} className="panel scroll-mt-24 p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <span className="icon-chip !h-11 !w-11">
            <User size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">2. Full manual audit — reviewed by our team</h2>
            <p className="mt-1 text-slate">We review your website by hand — SEO, speed, design, mobile and conversions — and email you a clear, prioritised action plan.</p>
          </div>
        </div>
        <div className="mt-5">
          <AuditRequestForm prefillUrl={result?.url ?? ''} check={result} preview={preview} />
        </div>
      </div>
    </div>
  );
}

/* A required single choice shown as pill buttons (native radios, so keyboard and forms work). */
const TOPIC_ICONS = [
  [/web ?app|website or/i, 'monitor-code'],
  [/package/i, 'layers'],
  [/seo|google|rank/i, 'search'],
  [/facebook|instagram|\bads?\b/i, 'zap'],
  [/reel|social|content|video/i, 'star'],
  [/\bai\b|automation/i, 'refresh'],
  [/mobile|app\b/i, 'smartphone'],
  [/e-?commerce|store|shop/i, 'shopping-cart'],
  [/morning/i, 'clock'],
  [/afternoon|evening/i, 'clock'],
  [/any time/i, 'calendar'],
];
const topicIcon = (text) => TOPIC_ICONS.find(([re]) => re.test(text))?.[1] || 'circle-help';

function ChipChoice({ id, name, label, options = [], value, onChange, error, tiles = false }) {
  return (
    <fieldset id={id} tabIndex={-1} className={`cst-chips${tiles ? ' is-tiles' : ''}`} aria-describedby={error ? `${id}-error` : undefined} data-invalid={error ? 'true' : undefined}>
      <legend>{label}<span className="text-danger" aria-hidden="true"> *</span></legend>
      <div>
        {options.map((o) => (
          <label key={o} className={`cst-chip${value === o ? ' is-on' : ''}`}>
            <input type="radio" name={name} value={o} checked={value === o} onChange={onChange} required aria-invalid={error ? 'true' : undefined} />
            <span>{tiles ? <i className="cst-chip-ic" aria-hidden="true"><Icon name={topicIcon(o)} size={22} /></i> : null}{o}</span>
          </label>
        ))}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 flex items-start gap-1.5 text-sm font-medium text-danger">
          <TriangleAlert size={16} className="mt-0.5 flex-none" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* Free consultation                                                    */
/* ------------------------------------------------------------------ */
const CONSULT_EMPTY = { fullName: '', email: '', phone: '', services: [], topic: '', preferredDate: '', timeWindow: '', timeZone: '', message: '', website: '' };

export function ConsultationForm({ preview = false, submitLabel = 'Book My Free Consultation' }) {
  const site = useSite();
  const choices = useServiceChoices();
  const options = { ...site.leads, serviceChoices: choices.map((c) => c.title) };
  const uid = useId();
  const id = (n) => `${uid}-${n}`;
  const f = useLeadForm({ endpoint: '/api/leads/consultation', empty: CONSULT_EMPTY, schema: (L) => L.makeConsultationSchema(options), preview });
  const d = describe(f.errors, id);
  const { setValues } = f;
  const [today, setToday] = useState('');
  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) setValues((v) => (v.timeZone ? v : { ...v, timeZone: tz }));
    } catch {
      /* time zone stays empty */
    }
  }, [setValues]);

  if (f.status === 'success') {
    return (
      <Success
        successRef={f.successRef}
        title="Consultation request received"
        message={options.consultationSuccessMessage || 'Thank you — we will email you shortly to confirm a time that suits you.'}
        onReset={() => f.setStatus('idle')}
        resetLabel="Send another request"
      />
    );
  }

  return (
    <div className="grid gap-5">
      {options.consultationBookingUrl ? (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-line bg-ice p-4 sm:flex-row sm:items-center sm:p-5">
          <p className="flex items-center gap-2.5 font-semibold">
            <CalendarClock size={22} className="flex-none text-blue-strong" aria-hidden="true" />
            Prefer to pick an exact time? Choose a free slot in our calendar.
          </p>
          <a href={options.consultationBookingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm flex-none">
            Pick a time
            <ExternalLink size={16} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      ) : null}
      <form onSubmit={f.submit} onFocusCapture={loadLeads} noValidate aria-label="Free consultation request" className="cst-form">
        <ErrorSummary
          errors={f.errors}
          id={id}
          summaryRef={f.summaryRef}
          labels={{
            fullName: 'Your Name',
            email: 'Email Address',
            phone: 'Phone / WhatsApp',
            services: 'Services',
            topic: 'Topic',
            preferredDate: 'Preferred Date',
            timeWindow: 'Preferred Time',
            timeZone: 'Time Zone',
            message: 'Message',
          }}
        />
        <fieldset className="cst-step">
          <legend><b>01</b>About you</legend>
          <div className="cst-fields">
            <ContactFields id={id} f={f} d={d} />
            <FieldBox id={id('phone')} icon={Phone} label="Phone / WhatsApp" optional error={f.errors.phone} className="sm:col-span-2">
              <input
                id={id('phone')}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={30}
                placeholder="e.g. +92 300 1234567"
                value={f.values.phone}
                onChange={f.set('phone')}
                {...d('phone')}
              />
            </FieldBox>
          </div>
        </fieldset>
        <fieldset className="cst-step">
          <legend><b>02</b>Your project</legend>
          <ServicePicker
            id={id('services')}
            label="Which services would you like to discuss?"
            choices={choices}
            value={f.values.services}
            onChange={(list) => {
              f.setValues((v) => ({ ...v, services: list }));
              if (f.errors.services) f.setErrors((prev) => ({ ...prev, services: undefined }));
            }}
            error={f.errors.services}
          />
          <FieldBox id={id('message')} icon={MessageSquareMore} label="What do you need help with?" required error={f.errors.message}>
            <textarea
              id={id('message')}
              name="message"
              rows={4}
              maxLength={3000}
              placeholder="A few lines about your business and what you'd like to achieve…"
              value={f.values.message}
              onChange={f.set('message')}
              className="resize-y"
              {...d('message')}
            />
          </FieldBox>
        </fieldset>
        <fieldset className="cst-step">
          <legend><b>03</b>When suits you</legend>
          <ChipChoice id={id('timeWindow')} name="timeWindow" label="Preferred Time" options={options.timeWindows} value={f.values.timeWindow} onChange={f.set('timeWindow')} error={f.errors.timeWindow} />
          <div className="cst-fields">
            <FieldBox id={id('preferredDate')} icon={CalendarDays} label="Preferred Date" optional error={f.errors.preferredDate}>
              <input
                id={id('preferredDate')}
                name="preferredDate"
                type="date"
                min={today || undefined}
                value={f.values.preferredDate}
                onChange={f.set('preferredDate')}
                {...d('preferredDate')}
              />
            </FieldBox>
            <FieldBox id={id('timeZone')} icon={Globe} label="Your Time Zone" optional error={f.errors.timeZone}>
              <input id={id('timeZone')} name="timeZone" maxLength={64} placeholder="e.g. Asia/Karachi" value={f.values.timeZone} onChange={f.set('timeZone')} {...d('timeZone')} />
            </FieldBox>
          </div>
        </fieldset>
        <Honeypot id={id('website')} value={f.values.website} onChange={f.set('website')} />
        <FormFooter status={f.status} serverMessage={f.serverMessage} submitLabel={submitLabel} privacyNote={site.quoteForm.privacyNote} />
      </form>
    </div>
  );
}
