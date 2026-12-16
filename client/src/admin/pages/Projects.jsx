import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, EmptyState, ErrorNote, PageTitle, Spinner, formatDate, useFeedback, useLoad, useUnsavedChanges } from '../ui.jsx';
import { FieldEditor } from '../components/FieldEditor.jsx';
import { STATUS_FIELD, StatusBadge } from '../components/CollectionManager.jsx';
import { rememberMedia } from '../components/MediaPicker.jsx';
import { slugify } from '../../../../shared/routes.js';

export function ProjectsList() {
  const auth = useAuth();
  const feedback = useFeedback();
  const { loading, data, error, reload, setData } = useLoad(() => api.get('/projects'));
  const canWrite = auth.can('content:write');

  async function move(index, delta) {
    const next = [...data];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    setData(next);
    try {
      await api.post('/projects/reorder', { ids: next.map((p) => p.id) });
    } catch (err) {
      feedback.error(err);
      reload();
    }
  }

  return (
    <>
      <PageTitle
        title="Portfolio"
        description="Projects shown on the homepage (featured) and the Portfolio page. Use real screenshots and facts only; a live link appears only when it is marked verified."
        actions={
          canWrite ? (
            <Link to="/admin/projects/new" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-strong px-4 text-sm font-semibold text-white hover:bg-[#0a55b3]">
              <Plus size={16} aria-hidden="true" /> New project
            </Link>
          ) : null
        }
      />
      <ErrorNote error={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : null}
      {data && !data.length ? <EmptyState title="No projects yet.">Add your first project to show it on the website.</EmptyState> : null}
      {data?.length ? (
        <Card padded={false}>
          <ul className="divide-y divide-line">
            {data.map((p, i) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                {p.cover ? (
                  <img src={p.cover.thumbUrl} alt="" className="h-12 w-16 rounded border border-line object-cover" />
                ) : (
                  <span className="grid h-12 w-16 place-items-center rounded border border-dashed border-[#b9cbe0] bg-mist text-[0.625rem] text-slate">No image</span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <Link to={`/admin/projects/${p.id}`} className="font-bold text-blue-strong underline-offset-2 hover:underline">
                      {p.name}
                    </Link>
                    <StatusBadge status={p.status} />
                    {p.featured ? <Badge tone="blue">Featured</Badge> : null}
                    {p.noindex ? <Badge>noindex</Badge> : null}
                    {p.hasVerifiedLiveUrl ? <Badge tone="green">Verified live link</Badge> : null}
                  </p>
                  <p className="truncate text-xs text-slate">
                    /portfolio/{p.slug} · {p.category || 'No category'} · updated {formatDate(p.updatedAt, false)}
                  </p>
                </div>
                {canWrite ? (
                  <div className="flex gap-0.5">
                    <Button size="icon" variant="ghost" aria-label={`Move ${p.name} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                      <ArrowUp size={15} aria-hidden="true" />
                    </Button>
                    <Button size="icon" variant="ghost" aria-label={`Move ${p.name} down`} disabled={i === data.length - 1} onClick={() => move(i, 1)}>
                      <ArrowDown size={15} aria-hidden="true" />
                    </Button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </>
  );
}

const BLANK = {
  name: '',
  slug: '',
  category: '',
  summary: '',
  liveUrl: '',
  liveUrlVerified: false,
  coverMediaId: null,
  coverAlt: '',
  featured: false,
  status: 'draft',
  noindex: false,
  metaTitle: '',
  metaDescription: '',
  tags: [],
  sections: [],
  images: [],
};

const MAIN_FIELDS = [
  { key: 'name', label: 'Project name', type: 'text', max: 200, required: true },
  { key: 'slug', label: 'Address (slug)', type: 'text', help: 'Leave empty to generate it from the name. Shown as /portfolio/your-slug' },
  { key: 'category', label: 'Category', type: 'text', max: 120, help: 'For example: Restaurant Website' },
  { key: 'summary', label: 'Summary', type: 'textarea', max: 600, help: 'A short, factual description. Do not include results or metrics that cannot be verified.' },
  { key: 'tags', label: 'Technology tags', type: 'tags', help: 'Only technologies that were really used. Separate with commas.' },
  {
    key: 'sections',
    label: 'Case-study sections',
    type: 'list',
    itemLabel: 'Section',
    max: 20,
    fields: [
      { key: 'heading', label: 'Heading', type: 'text', max: 200 },
      { key: 'bodyHtml', label: 'Content', type: 'richtext' },
    ],
  },
  {
    key: 'images',
    label: 'Gallery images',
    type: 'list',
    itemLabel: 'Image',
    max: 30,
    fields: [
      { key: 'mediaId', label: 'Image', type: 'mediaId' },
      { key: 'alt', label: 'Alt text', type: 'text', max: 300 },
      { key: 'caption', label: 'Caption (optional)', type: 'text', max: 300 },
    ],
  },
];

const SIDE_FIELDS = [
  STATUS_FIELD,
  { key: 'featured', label: 'Featured on the homepage', type: 'toggle' },
  { key: 'coverMediaId', label: 'Cover image (screenshot)', type: 'mediaId', help: 'Use a genuine screenshot of the project.' },
  { key: 'coverAlt', label: 'Cover alt text', type: 'text', max: 300 },
  { key: 'liveUrl', label: 'Live URL (optional)', type: 'text', placeholder: 'https://…' },
  { key: 'liveUrlVerified', label: 'I have verified this live URL', type: 'toggle', help: 'The link is only shown publicly when this is switched on.' },
  { key: 'noindex', label: 'Hide the detail page from search engines (noindex)', type: 'toggle', help: 'Keep this on until the case study has real content.' },
  { key: 'metaTitle', label: 'SEO title (optional)', type: 'text', max: 110 },
  { key: 'metaDescription', label: 'Meta description (optional)', type: 'textarea', max: 320 },
];

export function ProjectEditor() {
  const { id } = useParams();
  const isNew = id === 'new';
  const auth = useAuth();
  const feedback = useFeedback();
  const navigate = useNavigate();
  const canWrite = auth.can('content:write');
  const [state, setState] = useState({ loading: !isNew, error: null });
  const [value, setValue] = useState(BLANK);
  const [dirty, setDirty] = useState(false);
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  useUnsavedChanges(dirty);

  const adopt = (p) => {
    rememberMedia(p.cover);
    p.images.forEach((i) => rememberMedia(i.media));
    setValue({ ...BLANK, ...Object.fromEntries(Object.keys(BLANK).map((k) => [k, p[k]])), images: p.images.map(({ mediaId, alt, caption }) => ({ mediaId, alt, caption })) });
    setDirty(false);
  };

  useEffect(() => {
    if (isNew) {
      setValue(BLANK);
      setState({ loading: false, error: null });
      return;
    }
    setState({ loading: true, error: null });
    api
      .get(`/projects/${id}`)
      .then((p) => {
        adopt(p);
        setState({ loading: false, error: null });
      })
      .catch((error) => setState({ loading: false, error }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (state.loading) return <Spinner />;
  if (state.error) return <ErrorNote error={state.error} />;

  const change = (v) => {
    setValue(v);
    setDirty(true);
  };

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      const payload = { ...value, slug: value.slug || slugify(value.name), images: value.images.filter((i) => i.mediaId) };
      const saved = isNew ? await api.post('/projects', payload) : await api.put(`/projects/${id}`, payload);
      feedback.success(saved.status === 'published' ? 'Project saved. The website has been updated.' : 'Project saved as a draft (not visible on the website).');
      setDirty(false);
      if (isNew) navigate(`/admin/projects/${saved.id}`, { replace: true });
      else adopt(saved);
    } catch (err) {
      setFormError(err);
      feedback.error(err);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    const okay = await feedback.confirm({
      title: `Delete “${value.name}”?`,
      message: 'The project is removed from the website immediately. This cannot be undone.',
      confirmLabel: 'Delete project',
      danger: true,
    });
    if (!okay) return;
    try {
      await api.del(`/projects/${id}`);
      setDirty(false);
      feedback.success('Project deleted.');
      navigate('/admin/projects');
    } catch (err) {
      feedback.error(err);
    }
  }

  return (
    <form onSubmit={save} noValidate>
      <p className="mb-3">
        <Link to="/admin/projects" className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-blue-strong">
          <ArrowLeft size={15} aria-hidden="true" /> All projects
        </Link>
      </p>
      <PageTitle
        title={isNew ? 'New project' : `Edit: ${value.name}`}
        description={dirty ? <Badge tone="red">Unsaved changes</Badge> : null}
        actions={
          <>
            {!isNew && value.status === 'published' ? (
              <a
                href={`/portfolio/${value.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-ice"
              >
                <ExternalLink size={16} aria-hidden="true" /> View live
              </a>
            ) : null}
            {canWrite ? (
              <Button type="submit" variant="primary" icon={Save} busy={busy} disabled={!dirty}>
                Save project
              </Button>
            ) : null}
          </>
        }
      />
      {formError && Object.keys(formError.fields ?? {}).length ? (
        <p role="alert" className="mb-3 text-sm font-semibold text-danger">
          Please check the highlighted fields.
        </p>
      ) : null}
      <fieldset disabled={!canWrite} className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card title="Project">
          <FieldEditor fields={MAIN_FIELDS} value={value} errors={formError?.fields} onChange={change} />
        </Card>
        <div className="space-y-4">
          <Card title="Publishing and media">
            <FieldEditor fields={SIDE_FIELDS} value={value} errors={formError?.fields} onChange={change} />
          </Card>
          {!isNew && canWrite ? (
            <Card title="Danger zone">
              <Button variant="danger" icon={Trash2} onClick={remove}>
                Delete project
              </Button>
            </Card>
          ) : null}
        </div>
      </fieldset>
    </form>
  );
}
