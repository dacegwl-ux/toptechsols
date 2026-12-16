import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Eye, EyeOff, History, MonitorPlay, Plus, Save, Trash2, Undo2, Upload } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, ErrorNote, Field, Modal, PageTitle, Spinner, Toggle, cx, formatDate, inputClass, useFeedback, useLoad, useUnsavedChanges } from '../ui.jsx';
import { FieldEditor, defaultFor } from '../components/FieldEditor.jsx';
import { rememberMedia } from '../components/MediaPicker.jsx';
import { SnippetPreview } from './Seo.jsx';
import { SECTION_TYPES } from '../../../../shared/sections.js';
import { slugify } from '../../../../shared/routes.js';

export function PageStatus({ page }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {page.scheduled ? <Badge tone="amber">Scheduled</Badge> : page.published ? <Badge tone="green">Published</Badge> : <Badge>Not published</Badge>}
      {page.published && page.hasUnpublishedChanges ? <Badge tone="amber">Draft changes</Badge> : null}
      {page.redirectTo ? <Badge tone="amber">Legacy — redirects to service</Badge> : null}
      {page.noindex ? <Badge>noindex</Badge> : null}
    </span>
  );
}

export function PagesList() {
  const auth = useAuth();
  const feedback = useFeedback();
  const navigate = useNavigate();
  const { loading, data, error, reload } = useLoad(() => api.get('/pages'));
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ title: '', slug: '' });
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function create(e) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      const page = await api.post('/pages', { title: form.title, slug: form.slug || slugify(form.title) });
      feedback.success('Page created as an unpublished draft.');
      navigate(`/admin/pages/${page.id}`);
    } catch (err) {
      setFormError(err);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageTitle
        title="Pages & sections"
        description="Manage every public page and its sections. Publish to apply changes; unpublish to hide the page, its navigation and homepage links. Navigation visibility alone hides only the menu item."
        actions={
          auth.can('content:write') ? (
            <Button variant="primary" icon={Plus} onClick={() => setCreating(true)}>
              New page
            </Button>
          ) : null
        }
      />
      <ErrorNote error={error} onRetry={reload} />
      {loading ? (
        <Spinner />
      ) : (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="bg-mist text-xs uppercase tracking-wide text-slate">
                <tr>
                  <th scope="col" className="px-4 py-2.5">
                    Page
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Address
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-2.5">
                    Publication / scheduled date
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((p) => (
                  <tr key={p.id} className="border-t border-line hover:bg-mist/70">
                    <td className="px-4 py-2.5">
                      <Link to={`/admin/pages/${p.id}`} className="font-bold text-blue-strong underline-offset-2 hover:underline">
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs">{p.path}{p.redirectTo && <span className="block text-slate mt-1">→ {p.redirectTo}</span>}</td>
                    <td className="px-4 py-2.5">
                      <PageStatus page={p} />
                    </td>
                    <td className="px-4 py-2.5">{formatDate(p.publishedAt)}{auth.can('content:publish') && !p.published && !p.scheduled && !p.category && <Button className="ml-3" size="sm" onClick={async()=>{if(!await feedback.confirm({title:`Publish ${p.title}?`,message:"Publishes the saved draft and makes its configured navigation links available.",confirmLabel:"Publish"}))return;try{await api.post(`/content/${p.id}/publish`,{});reload();feedback.success("Page published.");}catch(e){feedback.error(e);}}}>Publish</Button>}{auth.can('content:publish') && p.slug!=='home' && (p.published || p.scheduled) && <Button className="ml-3" size="sm" onClick={async()=>{if(!await feedback.confirm({title:`Unpublish ${p.title}?`,message:"This hides the page and cancels any scheduled release.",confirmLabel:"Unpublish",danger:true}))return;try{await api.post(`/pages/${p.id}/unpublish`);reload();feedback.success("Page hidden from the website.");}catch(e){feedback.error(e);}}}>Unpublish</Button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {creating ? (
        <Modal title="New page" size="sm" onClose={() => setCreating(false)}>
          <form onSubmit={create} className="space-y-4">
            <ErrorNote error={formError && !Object.keys(formError.fields).length ? formError : null} />
            <Field label="Page title" required error={formError?.fields?.title}>
              {(p) => <input {...p} className={inputClass} value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />}
            </Field>
            <Field label="Address (slug)" help={`The page will be available at /${form.slug || slugify(form.title) || 'your-page'}`} error={formError?.fields?.slug}>
              {(p) => (
                <input {...p} className={inputClass} value={form.slug} placeholder={slugify(form.title)} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} />
              )}
            </Field>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setCreating(false)}>Cancel</Button>
              <Button type="submit" variant="primary" busy={busy} disabled={!form.title.trim()}>
                Create draft
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </>
  );
}

const stripMedia = (v) => {
  if (Array.isArray(v)) return v.map(stripMedia);
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.entries(v)
        .filter(([k]) => k !== 'media')
        .map(([k, val]) => [k, stripMedia(val)]),
    );
  return v;
};

function AddSection({ existingIds, onAdd, onClose }) {
  const [type, setType] = useState('rich_text');
  const [id, setId] = useState('');
  const suggested = useMemo(() => {
    const base = type.replace(/_/g, '-');
    let candidate = base;
    let n = 2;
    while (existingIds.includes(candidate)) candidate = `${base}-${n++}`;
    return candidate;
  }, [type, existingIds]);
  const finalId = slugify(id) || suggested;
  const clash = existingIds.includes(finalId);
  return (
    <Modal title="Add a section" size="sm" onClose={onClose}>
      <div className="space-y-4">
        <Field label="Section type" help={SECTION_TYPES[type].description}>
          {(p) => (
            <select {...p} className={inputClass} value={type} onChange={(e) => setType(e.target.value)}>
              {Object.entries(SECTION_TYPES).map(([key, def]) => (
                <option key={key} value={key}>
                  {def.label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Anchor id" help={`Used for in-page links, e.g. /#${finalId}`} error={clash ? 'Another section already uses this id.' : undefined}>
          {(p) => <input {...p} className={inputClass} value={id} placeholder={suggested} onChange={(e) => setId(e.target.value)} />}
        </Field>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            disabled={clash || !/^[a-z]/.test(finalId)}
            onClick={() => onAdd({ id: finalId, type, visible: true, data: Object.fromEntries(SECTION_TYPES[type].fields.map((f) => [f.key, defaultFor(f)])) })}
          >
            Add section
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export function PageEditor() {
  const { id } = useParams();
  const auth = useAuth();
  const feedback = useFeedback();
  const navigate = useNavigate();
  const canWrite = auth.can('content:write');
  const canPublish = auth.can('content:publish');

  const [state, setState] = useState({ loading: true, error: null });
  const [page, setPage] = useState(null);
  const [title, setTitle] = useState('');
  const [sections, setSections] = useState([]);
  const [selected, setSelected] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState('');
  const [tab, setTab] = useState('content');
  const [adding, setAdding] = useState(false);
  const [meta, setMeta] = useState(null);
  const [metaError, setMetaError] = useState(null);
  const revisions = useLoad(() => (tab === 'history' ? api.get(`/pages/${id}/revisions`) : Promise.resolve(null)), [id, tab, page?.publishedAt, page?.draftUpdatedAt]);
  useUnsavedChanges(dirty);

  const adopt = (p) => {
    rememberMedia(p.ogMedia);
    setPage(p);
    setTitle(p.title);
    setSections(p.content.sections);
    setMeta({ metaTitle: p.metaTitle, metaDescription: p.metaDescription, canonicalUrl: p.canonicalUrl, noindex: p.noindex, ogMediaId: p.ogMediaId, category: p.category ?? '' });
    setDirty(false);
    setSelected((cur) => (p.content.sections.some((s) => s.id === cur) ? cur : (p.content.sections[0]?.id ?? null)));
  };

  useEffect(() => {
    setState({ loading: true, error: null });
    api
      .get(`/pages/${id}`)
      .then((p) => {
        adopt(p);
        setState({ loading: false, error: null });
      })
      .catch((error) => setState({ loading: false, error }));
  }, [id]);

  if (state.loading) return <Spinner />;
  if (state.error) return <ErrorNote error={state.error} />;

  const change = (next) => {
    setSections(next);
    setDirty(true);
  };
  const updateSection = (sid, patch) => change(sections.map((s) => (s.id === sid ? { ...s, ...patch } : s)));
  const move = (index, delta) => {
    const next = [...sections];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    change(next);
  };

  async function save() {
    setBusy('save');
    try {
      adopt(await api.put(`/pages/${id}`, { title, content: { sections: stripMedia(sections) } }));
      feedback.success('Draft saved. It is not public until you publish.');
      return true;
    } catch (err) {
      feedback.error(err);
      return false;
    } finally {
      setBusy('');
    }
  }

  async function preview() {
    if (dirty && !(await save())) return;
    window.open(`/admin/preview/${id}`, '_blank', 'noopener');
  }

  async function publish() {
    if (dirty && !(await save())) return;
    const okay = await feedback.confirm({
      title: `Publish “${title}”?`,
      message: 'The current draft replaces the live version of this page immediately. You can roll back to an earlier version from the History tab.',
      confirmLabel: 'Publish',
    });
    if (!okay) return;
    setBusy('publish');
    try {
      const result = await api.post(`/content/${id}/publish`, {});
      adopt(result.page);
      feedback.success('Published. The live page has been updated.');
    } catch (err) {
      feedback.error(err);
    } finally {
      setBusy('');
    }
  }

  async function unpublish() {
    const okay = await feedback.confirm({
      title: `Unpublish “${title}”?`,
      message: 'The page will no longer be reachable on the public website. Its draft and history are kept.',
      confirmLabel: 'Unpublish',
      danger: true,
    });
    if (!okay) return;
    try {
      adopt(await api.post(`/pages/${id}/unpublish`));
      feedback.success('Page unpublished.');
    } catch (err) {
      feedback.error(err);
    }
  }

  async function remove() {
    const okay = await feedback.confirm({
      title: `Delete “${title}”?`,
      message: 'The page, its draft and its whole history are deleted. This cannot be undone.',
      confirmLabel: 'Delete page',
      danger: true,
    });
    if (!okay) return;
    try {
      await api.del(`/pages/${id}`);
      setDirty(false);
      feedback.success('Page deleted.');
      navigate('/admin/pages');
    } catch (err) {
      feedback.error(err);
    }
  }

  async function rollback(revisionId, target) {
    const okay = await feedback.confirm(
      target === 'published'
        ? {
            title: `Roll back to revision #${revisionId}?`,
            message: 'That version becomes the live page immediately and replaces the current draft. The rollback itself is recorded as a new revision.',
            confirmLabel: 'Roll back and publish',
          }
        : {
            title: `Load revision #${revisionId} into the draft?`,
            message: 'Your current draft is replaced by that version. Nothing changes on the live page until you publish.',
            confirmLabel: 'Load into draft',
          },
    );
    if (!okay) return;
    try {
      const result = await api.post(`/content/${id}/rollback`, { revisionId, target });
      adopt(result.page);
      feedback.success(target === 'published' ? 'Rolled back. The live page now shows that version.' : 'Revision loaded into the draft.');
      setTab('content');
    } catch (err) {
      feedback.error(err);
    }
  }

  async function saveMeta(e) {
    e.preventDefault();
    setBusy('meta');
    setMetaError(null);
    try {
      const p = await api.patch(`/pages/${id}/meta`, meta);
      setPage(p);
      feedback.success('SEO settings saved. They apply to the live page immediately.');
    } catch (err) {
      setMetaError(err);
      feedback.error(err);
    } finally {
      setBusy('');
    }
  }

  const current = sections.find((s) => s.id === selected);
  const tabs = [
    ['content', 'Content'],
    ['seo', 'SEO'],
    ['history', 'History'],
  ];

  return (
    <>
      <p className="mb-3">
        <Link to="/admin/pages" className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-blue-strong">
          <ArrowLeft size={15} aria-hidden="true" /> All pages
        </Link>
      </p>
      <PageTitle
        title={`Edit: ${page.title}`}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs">{page.path}</span>
            <PageStatus page={{ ...page, hasUnpublishedChanges: page.hasUnpublishedChanges || dirty }} />
            {dirty ? <Badge tone="red">Unsaved changes</Badge> : null}
          </span>
        }
        actions={
          <>
            {page.published ? (
              <a
                href={page.path}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-ice"
              >
                <ExternalLink size={16} aria-hidden="true" /> View live
              </a>
            ) : null}
            <Button icon={MonitorPlay} onClick={preview}>
              Preview draft
            </Button>
            {canWrite ? (
              <Button icon={Save} busy={busy === 'save'} disabled={!dirty} onClick={save}>
                Save draft
              </Button>
            ) : null}
            {canPublish ? (
              <Button variant="primary" icon={Upload} busy={busy === 'publish'} disabled={!dirty && !page.hasUnpublishedChanges && page.published} onClick={publish}>
                Publish
              </Button>
            ) : null}
          </>
        }
      />

      {page.redirectTo && <Card><p className="text-sm">This historical solution page now redirects to <a href={page.redirectTo} target="_blank" rel="noopener noreferrer" className="font-bold text-blue-strong">{page.redirectTo}</a>. Existing drafts and revisions remain editable for reference. To change the live service, use <Link className="font-bold text-blue-strong" to="/admin/services">Services</Link>.</p></Card>}
      <div role="tablist" aria-label="Page editor" className="mb-4 flex gap-1 border-b border-line">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cx('min-h-10 rounded-t-lg px-4 text-sm font-bold', tab === key ? 'border border-b-0 border-line bg-white text-blue-strong' : 'text-slate hover:bg-white/60')}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'content' ? (
        <div className="grid gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
          <div className="space-y-4">
            <Card title="Page">
              <Field label="Page title" help="Used in the browser tab and search results unless an SEO title is set.">
                {(p) => (
                  <input
                    {...p}
                    className={inputClass}
                    value={title}
                    disabled={!canWrite}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      setDirty(true);
                    }}
                  />
                )}
              </Field>
            </Card>
            <Card
              title="Sections"
              padded={false}
              actions={
                canWrite ? (
                  <Button size="sm" icon={Plus} onClick={() => setAdding(true)}>
                    Add
                  </Button>
                ) : null
              }
            >
              <ol>
                {sections.map((s, i) => (
                  <li key={s.id} className={cx('flex items-center gap-1 border-t border-line px-2 py-1.5 first:border-t-0', selected === s.id && 'bg-ice')}>
                    <button
                      type="button"
                      onClick={() => setSelected(s.id)}
                      aria-current={selected === s.id ? 'true' : undefined}
                      className="min-h-10 min-w-0 flex-1 rounded px-2 text-left"
                    >
                      <span className={cx('block truncate text-sm font-bold', !s.visible && 'text-slate line-through')}>{SECTION_TYPES[s.type]?.label ?? s.type}</span>
                      <span className="block truncate font-mono text-[0.6875rem] text-slate">#{s.id}</span>
                    </button>
                    {canWrite ? (
                      <>
                        <button
                          type="button"
                          className="grid h-9 w-8 place-items-center rounded hover:bg-white disabled:opacity-30"
                          aria-label={`Move ${s.id} up`}
                          disabled={i === 0}
                          onClick={() => move(i, -1)}
                        >
                          <ArrowUp size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="grid h-9 w-8 place-items-center rounded hover:bg-white disabled:opacity-30"
                          aria-label={`Move ${s.id} down`}
                          disabled={i === sections.length - 1}
                          onClick={() => move(i, 1)}
                        >
                          <ArrowDown size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="grid h-9 w-8 place-items-center rounded hover:bg-white"
                          aria-label={s.visible ? `Hide ${s.id}` : `Show ${s.id}`}
                          aria-pressed={!s.visible}
                          onClick={() => updateSection(s.id, { visible: !s.visible })}
                        >
                          {s.visible ? <Eye size={15} aria-hidden="true" /> : <EyeOff size={15} className="text-slate" aria-hidden="true" />}
                        </button>
                      </>
                    ) : null}
                  </li>
                ))}
              </ol>
              {!sections.length ? <p className="p-4 text-sm text-slate">This page has no sections yet.</p> : null}
            </Card>
            {canWrite && !page.isSystem ? (
              <Card title="Danger zone">
                <Button variant="danger" icon={Trash2} onClick={remove}>
                  Delete page
                </Button>
              </Card>
            ) : null}
            {canPublish && (page.published || page.scheduled) && page.slug !== 'home' ? (
              <Button variant="ghost" onClick={unpublish}>
                {page.scheduled ? "Cancel scheduled publication" : "Unpublish this page"}
              </Button>
            ) : null}
          </div>

          {current ? (
            <Card
              title={`${SECTION_TYPES[current.type].label} — #${current.id}`}
              actions={
                canWrite ? (
                  <>
                    <Toggle checked={current.visible} onChange={(v) => updateSection(current.id, { visible: v })} label="Visible" />
                    <Button
                      size="sm"
                      variant="danger"
                      icon={Trash2}
                      onClick={async () => {
                        if (
                          await feedback.confirm({
                            title: 'Remove this section?',
                            message: 'The section is removed from the draft. The live page is unchanged until you publish.',
                            confirmLabel: 'Remove',
                            danger: true,
                          })
                        ) {
                          change(sections.filter((s) => s.id !== current.id));
                          setSelected(sections.find((s) => s.id !== current.id)?.id ?? null);
                        }
                      }}
                    >
                      Remove
                    </Button>
                  </>
                ) : null
              }
            >
              <p className="mb-4 text-sm text-slate">{SECTION_TYPES[current.type].description}</p>
              <fieldset disabled={!canWrite} className="min-w-0">
                <FieldEditor key={current.id} fields={SECTION_TYPES[current.type].fields} value={current.data} onChange={(data) => updateSection(current.id, { data })} />
              </fieldset>
            </Card>
          ) : (
            <Card>
              <p className="text-sm text-slate">Select a section on the left to edit it, or add a new one.</p>
            </Card>
          )}
        </div>
      ) : null}

      {tab === 'seo' && meta ? (
        <Card title="Search and sharing">
          <form onSubmit={saveMeta} className="grid gap-6 lg:grid-cols-2">
            <fieldset disabled={!auth.can('seo:write')} className="min-w-0">
              <FieldEditor
                fields={[
                  {
                    key: 'metaTitle',
                    label: 'SEO title',
                    type: 'text',
                    max: 110,
                    help: 'Leave empty to use the page title with the site title template. Aim for under 60 characters.',
                  },
                  { key: 'metaDescription', label: 'Meta description', type: 'textarea', max: 320, help: 'One or two factual sentences. Aim for 120–160 characters.' },
                  { key: 'canonicalUrl', label: 'Canonical URL (optional)', type: 'text', help: 'Leave empty to use this page’s own address.' },
                  { key: 'ogMediaId', label: 'Social sharing image', type: 'mediaId', help: 'Shown when the page is shared. Recommended 1200×630.' },
                  { key: 'noindex', label: 'Hide this page from search engines (noindex)', type: 'toggle' },
                  {
                    key: 'category',
                    label: 'Blog category (optional)',
                    type: 'text',
                    max: 60,
                    help: 'Give a page a category (e.g. SEO, Google Search Console, AI for Business, Digital Marketing) to list it on the Blog with search and filters.',
                  },
                ]}
                value={meta}
                errors={metaError?.fields}
                onChange={setMeta}
              />
              <Button type="submit" variant="primary" className="mt-4" busy={busy === 'meta'}>
                Save SEO settings
              </Button>
            </fieldset>
            <div>
              <p className="mb-2 text-sm font-semibold">Search result preview</p>
              <SnippetPreview path={page.path} title={meta.metaTitle || title} description={meta.metaDescription} noindex={meta.noindex} />
              <p className="mt-3 text-xs text-slate">An approximation. Search engines choose what to display and no ranking or rich result is guaranteed.</p>
            </div>
          </form>
        </Card>
      ) : null}

      {tab === 'history' ? (
        <Card title="Published versions" padded={false}>
          {revisions.loading ? (
            <Spinner />
          ) : revisions.data?.length ? (
            <ul className="divide-y divide-line">
              {revisions.data.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
                      <History size={15} aria-hidden="true" />
                      Revision #{r.id} · {r.title}
                      {r.isPublished ? <Badge tone="green">Live</Badge> : r.isScheduled ? <Badge tone="amber">Scheduled</Badge> : null}
                      <Badge>{r.kind}</Badge>
                    </p>
                    <p className="text-xs text-slate">
                      {formatDate(r.createdAt)} · {r.author}
                      {r.note ? ` · ${r.note}` : ''}
                    </p>
                  </div>
                  {canPublish && !r.isPublished ? (
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" onClick={() => rollback(r.id, 'draft')}>
                        Load into draft
                      </Button>
                      <Button size="sm" icon={Undo2} onClick={() => rollback(r.id, 'published')}>
                        Roll back to this
                      </Button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-slate">This page has never been published, so there is no history yet.</p>
          )}
        </Card>
      ) : null}

      {adding ? (
        <AddSection
          existingIds={sections.map((s) => s.id)}
          onClose={() => setAdding(false)}
          onAdd={(section) => {
            change([...sections, section]);
            setSelected(section.id);
            setAdding(false);
          }}
        />
      ) : null}
    </>
  );
}
