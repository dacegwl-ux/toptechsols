import { DraftGenerator } from '../components/DraftGenerator.jsx';
import { normalizeKeyword } from '../../../../shared/contentDrafts.js';
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, ErrorNote, PageTitle, Spinner, useFeedback, useLoad, useUnsavedChanges } from '../ui.jsx';
import { CollectionManager, STATUS_FIELD, StatusBadge } from '../components/CollectionManager.jsx';
import { FieldEditor } from '../components/FieldEditor.jsx';
import { Icon } from '../../public/ui/Icon.jsx';
import { ToolLogo } from '../../public/ui/BrandLogo.jsx';
import { NAV_LOCATIONS, NAV_LOCATION_LABELS, SOCIAL_LABELS, SOCIAL_PLATFORMS, TOOL_LOGO_KEYS } from '../../../../shared/constants.js';
import { slugify } from '../../../../shared/routes.js';

const withSlug = (titleKey) => (v) => ({ ...v, slug: v.slug || slugify(v[titleKey]) });

export function ServicesPage() {
  return (
    <>
      <PageTitle title="Services" description="Service cards shown on the homepage and the Services page. Each published service also has its own page at /services/…" />
      <CollectionManager
        title="Services"
        endpoint="/services"
        itemName="Service"
        prepare={withSlug('title')}
        editorExtra={({value,onApply,items,id})=><><DraftGenerator value={value} onApply={onApply}/>{normalizeKeyword(value.focusKeyword)&&items.some(s=>s.id!==id&&normalizeKeyword(s.focusKeyword)===normalizeKeyword(value.focusKeyword))&&<p role="status" className="mb-3 text-sm text-danger">Another service targets this focus keyword. Review Admin → SEO → Keyword manager.</p>}</>}
        fields={(services,editingId)=>[
          { key: 'title', label: 'Title', type: 'text', max: 150, required: true },
          { key: 'slug', label: 'Address (slug)', type: 'text', help: 'Leave empty to generate it from the title. Shown as /services/your-slug' },
          { key: 'icon', label: 'Icon', type: 'icon' },
          {
            key: 'imageMediaId',
            label: 'Service image (optional)',
            type: 'mediaId',
            help: 'Shown at the top of this service\'s page. On the homepage, Services and Solutions cards, the current services show their built-in set of three card photos instead; this image is used on the card only for a new service that has no photo set yet. A wide image (about 16:9) works best.',
          },
          { key: 'imageAlt', label: 'Image description (alt text)', type: 'text', max: 300, help: 'Inspect the actual uploaded image. A service title is not an image description.' },
          { key: 'summary', label: 'Card summary', type: 'textarea', max: 400 },
          { key:'answerIntro', label:'Direct answer (40–60 words)', type:'textarea', max:3000, help:'Review the starter text. Describe this service without unconfirmed claims.' },
          ...[{key:'scopeText',label:'What is included / possible scope'},{key:'processText',label:'Process'},{key:'priceFactors',label:'Price factors'},{key:'timelineFactors',label:'Timeline factors'},{key:'technologyText',label:'Technology considerations'}].map(f=>({...f,type:'textarea',max:3000})),
          { key:'noindex',label:'Exclude service from search indexing',type:'toggle' },
          { key: 'detailsHtml', label: 'Full details', type: 'richtext', help: 'Describe the real scope of this service. Do not add prices or guarantees that are not confirmed.' },
          { key: 'metaTitle', label: 'SEO title (optional)', type: 'text', max: 110 },
          { key: 'metaDescription', label: 'Meta description (optional)', type: 'textarea', max: 320 },
          { key: 'priceMin', label: 'Minimum price (0 = unset)', type: 'number', min:0, max:9999999999.99, step:0.01 },
          { key: 'priceMax', label: 'Maximum price (0 = unset)', type: 'number', min:0, max:9999999999.99, step:0.01 },
          { key: 'currency', label: 'Currency', type: 'select', default:'USD', options:['USD','EUR','GBP'].map(value=>({value,label:value})) },
          { key: 'priceUnit', label: 'Billing unit', type: 'select', default:'project', options:['project','month','hour'].map(value=>({value,label:value})) },
          { key: 'showInSolutions', label: 'Show card in Solutions and homepage', type: 'toggle', default:true, help:'The published service remains accessible in Services when this is disabled.' },
          { key: 'showPrice', label: 'Publish approved price range', type: 'toggle', help:'Only enable after approving both amounts. Otherwise the public card says Custom quote.' },
          { key: 'focusKeyword', label: 'Focus keyword (internal)', type:'text', max:200 },
          { key: 'secondaryKeywords', label: 'Secondary keywords (internal)', type:'textarea', max:3000 },
          { key: 'faqItems', label: 'Service FAQs', type:'list', max:20, itemLabel:'FAQ', fields:[{key:'question',label:'Question',type:'text',max:300,required:true},{key:'answer',label:'Answer (plain text)',type:'textarea',max:3000,required:true},{key:'status',label:'Publication status',type:'select',default:'draft',options:[{value:'draft',label:'Draft'},{value:'published',label:'Published'}]}] },
          { key: 'parentServiceId' , label: 'Parent service', type: 'select', numeric: true, default:0, options:[{value:0,label:'None — top-level service'},...services.filter(s=>s.id!==editingId && (!s.parentServiceId || s.id===services.find(v=>v.id===editingId)?.parentServiceId)).map(s=>({value:s.id,label:s.title}))], help:'Only published parents appear in breadcrumbs and related service links.' },
          { key: 'relatedPaths', label: 'Related industry, guide and portfolio pages', type: 'textarea', rows:5, max:6000, help:'One internal path per line, e.g. /education-website-development or /portfolio/uzengu-english-learning. Published targets gain reciprocal links; drafts and scheduled articles stay hidden.' },
          STATUS_FIELD,
        ]}
        columns={(s) => (
          <span className="flex items-center gap-3">
            <span className="text-blue-strong">
              <Icon name={s.icon} size={22} />
            </span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-2 font-bold">
                {s.title} <StatusBadge status={s.status} />
              </span>
              <span className="block truncate text-xs text-slate">
                /services/{s.slug} · {s.summary}
              </span>
            </span>
          </span>
        )}
      />
    </>
  );
}

export function FaqsPage() {
  return (
    <>
      <PageTitle
        title="FAQs"
        description="Questions and direct answers shown in the FAQ section. Keep answers factual: no prices, timescales or guarantees that have not been confirmed."
      />
      <CollectionManager
        title="Frequently asked questions"
        endpoint="/faqs"
        itemName="FAQ"
        fields={[
          { key: 'question', label: 'Question', type: 'text', max: 300, required: true },
          { key: 'answerHtml', label: 'Answer', type: 'richtext' },
          { key: 'icon', label: 'Icon', type: 'icon', default: 'circle-help' },
          STATUS_FIELD,
        ]}
        columns={(f) => (
          <span className="flex items-center gap-3">
            <span className="text-blue-strong">
              <Icon name={f.icon} size={20} />
            </span>
            <span className="flex flex-wrap items-center gap-2 font-bold">
              {f.question} <StatusBadge status={f.status} />
            </span>
          </span>
        )}
      />
    </>
  );
}

export function TeamPage() {
  return (
    <>
      <PageTitle title="Team" description="People shown on the Who Are We page and in the “Meet the Team” section. Upload a real photo for each person; without one, their initials are shown." />
      <CollectionManager
        title="Team members"
        endpoint="/team"
        itemName="Team member"
        fields={[
          { key: 'name', label: 'Name', type: 'text', max: 150, required: true },
          { key: 'role', label: 'Role / job title', type: 'text', max: 150 },
          { key: 'education', label: 'Education', type: 'text', max: 300, help: 'Degrees, e.g. BSCS or M.Phil, MBA (IT).' },
          { key: 'experience', label: 'Experience', type: 'text', max: 150, help: 'e.g. 10+ years' },
          { key: 'bio', label: 'Profile', type: 'textarea', max: 1200, help: 'A short professional profile: background and what this person brings to projects.' },
          { key: 'expertise', label: 'Expertise', type: 'textarea', max: 1200, help: 'One skill or technology per line, e.g. React, Node.js, UI/UX design.' },
          { key: 'responsibilities', label: 'Responsibilities', type: 'textarea', max: 1200, help: 'One responsibility per line, e.g. Client communication and project planning.' },
          { key: 'photoMediaId', label: 'Photo', type: 'mediaId', help: 'A square, well-lit head-and-shoulders photo works best (at least 400×400).' },
          { key: 'photoAlt', label: 'Photo description (alt text)', type: 'text', max: 300, help: 'For example: Photo of Sikandar Iqbal' },
          STATUS_FIELD,
        ]}
        columns={(m) => (
          <span className="flex items-center gap-3">
            {m.photo ? (
              <img src={m.photo.thumbUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <span className="grid h-10 w-10 place-items-center rounded-full bg-ice text-sm font-extrabold text-blue-strong">{m.name.slice(0, 1)}</span>
            )}
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-2 font-bold">
                {m.name} <StatusBadge status={m.status} />
                {!m.photo ? <Badge tone="amber">No photo yet</Badge> : null}
              </span>
              <span className="block truncate text-xs text-slate">{m.role || 'No role set'}</span>
            </span>
          </span>
        )}
      />
    </>
  );
}

export function ToolsPage() {
  return (
    <>
      <PageTitle title="Tools" description="The technology grid in “Tools I Use”. Only list tools that are genuinely used." />
      <CollectionManager
        title="Tools"
        endpoint="/tools"
        itemName="Tool"
        fields={[
          { key: 'label', label: 'Label', type: 'text', max: 80, required: true },
          { key: 'logoKey', label: 'Built-in logo', type: 'select', options: TOOL_LOGO_KEYS.map((k) => ({ value: k, label: k })), default: 'generic' },
          { key: 'logoMediaId', label: 'Custom logo (optional)', type: 'mediaId', help: 'Overrides the built-in logo. Use a square PNG or WebP.' },
          STATUS_FIELD,
        ]}
        columns={(t) => (
          <span className="flex items-center gap-3">
            {t.logo ? <img src={t.logo.thumbUrl} alt="" className="h-7 w-7 object-contain" /> : <ToolLogo logoKey={t.logoKey} size={26} />}
            <span className="flex flex-wrap items-center gap-2 font-bold">
              {t.label} <StatusBadge status={t.status} />
            </span>
          </span>
        )}
      />
    </>
  );
}

// One settings group edited with the schema-driven form (used here and on the Settings / SEO screens).
export function SettingsForm({ groupKey, title, fields, intro, extra, validate }) {
  const feedback = useFeedback();
  const { loading, data, error, reload } = useLoad(() => api.get('/settings'));
  const [value, setValue] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  useUnsavedChanges(dirty);

  useEffect(() => {
    if (data?.settings?.[groupKey]) {
      setValue(data.settings[groupKey]);
      setDirty(false);
    }
  }, [data, groupKey]);

  if (loading && !value)
    return (
      <Card title={title}>
        <Spinner />
      </Card>
    );
  if (error)
    return (
      <Card title={title}>
        <ErrorNote error={error} onRetry={reload} />
      </Card>
    );
  if (!value) return null;

  const problems = validate ? validate(value) : [];

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      const saved = await api.put(`/settings/${groupKey}`, value);
      setValue(saved.value);
      setDirty(false);
      feedback.success(`${title} saved.`);
    } catch (err) {
      setFormError(err);
      feedback.error(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title={title}>
      <form onSubmit={save} noValidate>
        {intro ? <p className="mb-4 text-sm text-slate">{intro}</p> : null}
        <FieldEditor
          fields={fields}
          value={value}
          errors={formError?.fields}
          onChange={(v) => {
            setValue(v);
            setDirty(true);
          }}
        />
        {problems.length ? (
          <ul role="alert" className="mt-4 list-disc space-y-1 rounded-lg border border-danger/30 bg-[#fef3f2] p-3 pl-7 text-sm font-medium text-danger">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        ) : null}
        {formError?.fields?.theme ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">
            {formError.fields.theme}
          </p>
        ) : null}
        {typeof extra === 'function'
          ? extra({
              value,
              setValue: (v) => {
                setValue(v);
                setDirty(true);
              },
              data,
            })
          : extra}
        <div className="mt-5 flex items-center gap-3">
          <Button type="submit" variant="primary" busy={busy} disabled={!dirty || problems.length > 0}>
            Save
          </Button>
          {dirty ? <Badge tone="red">Unsaved changes</Badge> : null}
        </div>
      </form>
    </Card>
  );
}

export function NavigationPage() {
  const auth = useAuth();
  return (
    <>
      <PageTitle title="Navigation & footer" description="Header and footer links, the header button, footer text and social links." />
      <div className="space-y-5">
        <CollectionManager
          title="Links"
          endpoint="/navigation"
          itemName="Link"
          groupBy="location"
          groupLabels={NAV_LOCATION_LABELS}
          fields={[
            { key: 'location', label: 'Where it appears', type: 'select', options: NAV_LOCATIONS.map((l) => ({ value: l, label: NAV_LOCATION_LABELS[l] })) },
            { key: 'label', label: 'Label', type: 'text', max: 80, required: true },
            { key: 'url', label: 'Link', type: 'url', help: 'A path (/about), an anchor (/#faq) or a full https:// address. Unsafe addresses are rejected.' },
            { key: 'newTab', label: 'Open in a new tab', type: 'toggle' },
            { key: 'visible', label: 'Visible', type: 'toggle', default: true },
          ]}
          columns={(n) => (
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-bold">{n.label}</span>
              <span className="font-mono text-xs text-slate">{n.url}</span>
              {!n.visible ? <Badge>Hidden</Badge> : null}
            </span>
          )}
        />
        <CollectionManager
          title="Social links"
          endpoint="/social-links"
          itemName="Social link"
          fields={[
            { key: 'platform', label: 'Platform', type: 'select', options: SOCIAL_PLATFORMS.map((p) => ({ value: p, label: SOCIAL_LABELS[p] })) },
            { key: 'label', label: 'Label', type: 'text', max: 80 },
            {
              key: 'url',
              label: 'Profile URL',
              type: 'text',
              placeholder: 'https://…',
              help: 'The full address of your profile, for example https://www.fiverr.com/yourname or https://www.linkedin.com/in/yourname',
            },
            {
              key: 'verified',
              label: 'I have verified this is the correct, live profile',
              type: 'toggle',
              help: 'A link is only shown on the website when it has a URL, is visible and is marked verified.',
            },
            { key: 'visible', label: 'Visible', type: 'toggle', default: true },
          ]}
          columns={(s) => (
            <span className="flex flex-wrap items-center gap-2">
              <span className="font-bold">{s.label || SOCIAL_LABELS[s.platform] || s.platform}</span>
              <span className="truncate font-mono text-xs text-slate">{s.url || 'No URL yet'}</span>
              {s.url && s.verified && s.visible ? <Badge tone="green">Shown on site</Badge> : <Badge tone="amber">Not shown</Badge>}
            </span>
          )}
        />
        {auth.can('settings:write:content') ? (
          <SettingsForm
            groupKey="layout"
            title="Header button and footer text"
            fields={[
              { key: 'headerCtaLabel', label: 'Header button label', type: 'text', max: 40 },
              { key: 'headerCtaUrl', label: 'Header button link', type: 'url' },
              { key: 'footerBlurb', label: 'Footer description', type: 'textarea', max: 300 },
              { key: 'footerConnectHeading', label: 'Footer “connect” heading', type: 'text', max: 60 },
              { key: 'footerNote', label: 'Footer copyright line', type: 'text', max: 200, help: 'Leave empty to show “© year name. All rights reserved.”' },
            ]}
          />
        ) : null}
      </div>
    </>
  );
}
