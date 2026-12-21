import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Button, ErrorNote, PageTitle, Spinner, cx, useFeedback, useLoad } from '../ui.jsx';
import { SettingsForm } from './Collections.jsx';
import { BrandMark } from '../../public/layout/Header.jsx';
import { cachedMedia } from '../components/MediaPicker.jsx';
import { DEFAULT_THEME, FONT_OPTIONS, contrastRatio, isHexColor, validateTheme } from '../../../../shared/contrast.js';

const fontOptions = Object.keys(FONT_OPTIONS).map((k) => ({ value: k, label: k === 'system' ? 'System font' : k === 'schibsted' ? 'Schibsted Grotesk' : k[0].toUpperCase() + k.slice(1) }));

function ThemePreview({ value }) {
  const ok = ['navy', 'blue', 'blueStrong', 'ice','red'].every((k) => isHexColor(value[k]));
  if (!ok) return null;
  const pairs = [
    ['Text on white', value.navy, '#FFFFFF'],
    ['Text on ice panel', value.navy, value.ice],
    ['Button label', '#FFFFFF', value.blueStrong],
    ['Link on white', value.blueStrong, '#FFFFFF'],
    ['Accent on white', value.blue, '#FFFFFF'],
    ['Red on white',value.red,'#FFFFFF'],
  ];
  return (
    <div className="mt-4">
      <p className="text-sm font-bold">Contrast check (WCAG)</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {pairs.map(([label, fg, bg]) => (
          <li key={label} className="flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-sm" style={{ background: bg, color: fg }}>
            <span className="font-bold">{label}</span>
            <span className="rounded bg-white px-1.5 font-mono text-xs text-[#0B1F3A]">{contrastRatio(fg, bg).toFixed(2)}:1</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Live preview of the header and footer logo while the brand settings are edited.
function BrandPreview({ value, data }) {
  const logo = value.logoMediaId ? (cachedMedia(value.logoMediaId) ?? data.media?.[value.logoMediaId] ?? null) : null;
  const footerLogo = value.footerLogoMediaId ? (cachedMedia(value.footerLogoMediaId) ?? data.media?.[value.footerLogoMediaId] ?? null) : null;
  const brand = { ...value, logo, footerLogo };
  return (
    <div className="mt-5 space-y-3">
      <p className="text-sm font-bold">Preview</p>
      <div className="rounded-xl border border-line bg-white px-5 py-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate">Header (computer)</p>
        <div className="hidden lg:block">
          <BrandMark brand={brand} />
        </div>
        <div className="lg:hidden" style={{ '--logo-h-sm': `${value.logoHeight}px` }}>
          <BrandMark brand={{ ...brand, logoHeightMobile: value.logoHeight }} />
        </div>
      </div>
      <div className="rounded-xl border border-line bg-white px-5 py-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate">Header (phone)</p>
        <div className="[&_.brand-img]:!h-[var(--logo-h-sm)]">
          <BrandMark brand={brand} />
        </div>
      </div>
      <div className="rounded-xl bg-navy px-5 py-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-white/70">Footer</p>
        <div className="[&_.brand-img]:!h-[var(--logo-h)]">
          <BrandMark brand={brand} light footer />
        </div>
      </div>
    </div>
  );
}

function RetentionExtra() {
  const feedback = useFeedback();
  const [busy, setBusy] = useState(false);
  return (
    <div className="mt-4 rounded-lg border border-line bg-mist p-3 text-sm">
      <p>The retention job runs automatically once a day. You can also run it now.</p>
      <Button
        size="sm"
        className="mt-2"
        busy={busy}
        onClick={async () => {
          if (
            !(await feedback.confirm({
              title: 'Run the retention job now?',
              message: 'Deleted requests past the purge period, and closed/spam requests past the retention period, are erased permanently.',
              confirmLabel: 'Run now',
              danger: true,
            }))
          )
            return;
          setBusy(true);
          try {
            const r = await api.post('/quotes/retention/run');
            feedback.success(`Retention applied: ${r.purgedDeleted + r.purgedOld} request(s) erased.`);
          } catch (err) {
            feedback.error(err);
          } finally {
            setBusy(false);
          }
        }}
      >
        Run retention now
      </Button>
    </div>
  );
}

const GROUPS = [
  {
    key: 'brand',
    label: 'Brand',
    title: 'Brand',
    extra: ({ value, data }) => <BrandPreview value={value} data={data} />,
    fields: [
      { key: 'name', label: 'Site / brand name', type: 'text', max: 80, required: true },
      { key: 'tagline', label: 'Tagline', type: 'text', max: 120 },
      { key: 'description', label: 'Short description', type: 'textarea', max: 320, help: 'A factual one- or two-sentence description.' },
      {
        key: 'logoMediaId',
        label: 'Navbar logo (optional)',
        type: 'mediaId',
        help: 'Upload the navbar logo. Also used in the footer when no separate footer logo is selected. Transparent PNG or WebP works best.',
      },
      { key: 'logoHeight', label: 'Logo height — header (computer)', type: 'range', min: 24, max: 140, step: 2, unit: 'px', default: 44 },
      { key: 'logoHeightMobile', label: 'Logo height — header (phone)', type: 'range', min: 24, max: 90, step: 2, unit: 'px', default: 40 },
      { key: 'footerLogoMediaId', label: 'Footer logo (optional)', type: 'mediaId', help: 'Upload a separate footer logo. Clear this field to use the navbar logo. Transparent PNG or WebP works best; use a light logo for a dark footer.' },
      { key: 'footerLogoHeight', label: 'Logo height — footer', type: 'range', min: 24, max: 140, step: 2, unit: 'px', default: 44 },
      { key: 'showName', label: 'Show the site name next to the logo', type: 'toggle', default: true, help: 'Switch off if your logo image already contains the name.' },
      { key: 'showTagline', label: 'Show the tagline under the name', type: 'toggle', default: true },
      { key: 'taglineGap', label: 'Space between the name and the tagline', type: 'range', min: 0, max: 24, step: 1, unit: 'px', default: 6 },
      { key: 'faviconMediaId', label: 'Favicon (optional)', type: 'mediaId', help: 'A square image, at least 180×180.' },
    ],
  },
  {
    key: 'theme',
    label: 'Theme',
    title: 'Theme colours and fonts',
    intro: 'Changes are only saved when every colour combination stays readable, so a colour change cannot break the design’s accessibility.',
    validate: validateTheme,
    fields: [
      { key: 'navy', label: 'Navy (text, footer)', type: 'color' },
      { key: 'blue', label: 'Accent blue (large headings, icons)', type: 'color' },
      { key: 'blueStrong', label: 'Strong blue (buttons, links)', type: 'color' },
      { key: 'ice', label: 'Ice blue (panels)', type: 'color' },
      { key: 'red', label: 'Red accent (actions and cards)', type: 'color' },
      { key: 'headingFont', label: 'Heading font', type: 'select', options: fontOptions },
      { key: 'bodyFont', label: 'Body font', type: 'select', options: fontOptions },
    ],
    extra: ({ value, setValue }) => (
      <>
        <ThemePreview value={value} />
        <Button size="sm" className="mt-3" onClick={() => setValue({ ...DEFAULT_THEME })}>
          Reset to the approved theme
        </Button>
      </>
    ),
  },
  {
    key: 'contact',
    label: 'Contact',
    title: 'Contact details',
    intro: 'Only add details you have verified. Empty fields are not shown anywhere on the website.',
    fields: [
      { key: 'email', label: 'Public email address', type: 'email' },
      { key: 'phone', label: 'Public phone number', type: 'text', max: 40 },
      { key: 'whatsapp', label: 'WhatsApp number (international format)', type: 'text', max: 40 },
      { key: 'location', label: 'Location (optional)', type: 'text', max: 160 },
    ],
  },
  {
    key: 'quoteForm',
    label: 'Quote form',
    title: 'Quote form options',
    intro: 'Choices offered in the public form. The service checkboxes are filled automatically from your published Services, so add, rename or unpublish a service under Services to change them. Budget ranges are intake options, not published prices.',
    fields: [
      {
        key: 'projectTypes',
        label: 'Extra accepted project types (legacy)',
        type: 'stringlist',
        help: 'Not shown to visitors any more. Kept so older links and integrations that send one of these values are still accepted.',
      },
      { key: 'budgetRanges', label: 'Budget ranges (leave empty to hide the field)', type: 'stringlist' },
      { key: 'timelines', label: 'Expected launch options (leave empty to hide the field)', type: 'stringlist' },
      { key: 'privacyNote', label: 'Privacy note under the form', type: 'text', max: 300 },
      { key: 'successMessage', label: 'Message after a successful submission', type: 'text', max: 300, help: 'Do not promise a response time unless you can keep it.' },
    ],
  },
  {
    key: 'leads',
    label: 'Audit & consultation',
    title: 'Free audit and free consultation',
    intro: 'Options for the Free Website Audit and Free Consultation forms. Requests appear under Quote requests, filtered by lead type.',
    fields: [
      { key: 'auditGoals', label: 'Audit goals (choices in the audit form)', type: 'stringlist' },
      {
        key: 'auditTurnaroundDays',
        label: 'Audit turnaround (business days)',
        type: 'range',
        min: 1,
        max: 14,
        step: 1,
        unit: ' days',
        default: 3,
        help: 'Shown to visitors after they request an audit. Promise only what you can keep.',
      },
      {
        key: 'auditSuccessMessage',
        label: 'Message after an audit request (optional)',
        type: 'text',
        max: 300,
        help: 'Leave empty to use the standard message with the turnaround above.',
      },
      {
        key: 'consultationTopics',
        label: 'Extra accepted consultation topics (legacy)',
        type: 'stringlist',
        help: 'The consultation form lists your published Services as checkboxes. These values are only accepted from older links and integrations.',
      },
      { key: 'timeWindows', label: 'Preferred time options', type: 'stringlist' },
      {
        key: 'consultationBookingUrl',
        label: 'Online booking link (optional)',
        type: 'text',
        max: 1024,
        help: 'For example your Calendly or Google Calendar booking page (must start with https://). When set, visitors can also pick an exact time.',
      },
      { key: 'consultationSuccessMessage', label: 'Message after a consultation request (optional)', type: 'text', max: 300 },
    ],
  },
  {
    key: 'notifications',
    label: 'Notifications',
    title: 'Email notifications',
    fields: [
      { key: 'quoteEmailEnabled', label: 'Email me when a new quote, audit or consultation request arrives', type: 'toggle' },
      { key: 'recipients', label: 'Recipients', type: 'stringlist', help: 'One email address per line.' },
    ],
    extra: ({ data }) => (
      <p className={cx('mt-4 rounded-lg border p-3 text-sm', data.smtpConfigured ? 'border-[#abefc6] bg-[#ecfdf3]' : 'border-[#fedf89] bg-[#fffaeb]')}>
        {data.smtpConfigured
          ? 'An SMTP server is configured on the server. Notification emails contain only the name and project type; details stay in the admin area.'
          : 'No SMTP server is configured (SMTP_HOST / SMTP_FROM in the server environment), so no emails will be sent yet.'}
      </p>
    ),
  },
  {
    key: 'integrations',
    label: 'Integrations',
    title: 'Analytics',
    intro: 'Optional. When an ID is set, visitors are asked for consent first; nothing loads and no cookie is set unless they accept.',
    fields: [{ key: 'analyticsId', label: 'Google Analytics 4 measurement ID', type: 'text', placeholder: 'G-XXXXXXXXXX' }],
  },
  {
    key: 'maintenance',
    label: 'Maintenance',
    title: 'Maintenance mode',
    intro: 'When on, visitors see a “temporarily unavailable” page (HTTP 503) and the quote form is closed. The admin area keeps working.',
    fields: [
      { key: 'enabled', label: 'Maintenance mode is on', type: 'toggle' },
      { key: 'message', label: 'Message for visitors', type: 'text', max: 300 },
    ],
  },
  {
    key: 'retention',
    label: 'Data retention',
    title: 'Quote data retention',
    intro: 'How long enquiry data is kept. Choose periods that match your privacy notice.',
    fields: [
      { key: 'quoteRetentionDays', label: 'Erase closed and spam requests after (days)', type: 'number', min: 0, max: 3650, help: '0 keeps them until they are deleted manually.' },
      { key: 'purgeDeletedAfterDays', label: 'Erase deleted requests after (days)', type: 'number', min: 1, max: 365 },
    ],
    extra: <RetentionExtra />,
  },
];

export function SettingsPage() {
  const auth = useAuth();
  const { loading, data, error, reload } = useLoad(() => api.get('/settings'));
  const [active, setActive] = useState(null);
  if (loading) return <Spinner />;
  if (error) return <ErrorNote error={error} onRetry={reload} />;
  const groups = GROUPS.filter((g) => data.editableKeys.includes(g.key));
  const current = groups.find((g) => g.key === active) ?? groups[0];
  return (
    <>
      <PageTitle
        title="Settings"
        description={
          auth.user.role === 'super_admin'
            ? 'Site-wide settings. SEO defaults are under SEO; header and footer text are under Navigation & footer.'
            : 'Settings you can manage. Other settings are restricted to super admins.'
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="min-w-0">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col">
            {groups.map((g) => (
              <li key={g.key}>
                <button
                  type="button"
                  aria-current={current.key === g.key ? 'true' : undefined}
                  onClick={() => setActive(g.key)}
                  className={cx(
                    'min-h-10 w-full whitespace-nowrap rounded-lg px-3 text-left text-sm font-bold',
                    current.key === g.key ? 'bg-blue-strong text-white' : 'bg-white hover:bg-ice',
                  )}
                >
                  {g.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {current ? (
          <SettingsForm
            key={current.key}
            groupKey={current.key}
            title={current.title}
            intro={current.intro}
            fields={current.fields}
            extra={current.extra}
            validate={current.validate}
          />
        ) : null}
      </div>
    </>
  );
}
