import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { ArrowDown, ArrowLeft, ArrowUp, Download, RotateCcw, Trash2 } from 'lucide-react';
import { api, qs } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, EmptyState, ErrorNote, Field, PageTitle, Pagination, Spinner, formatDate, inputClass, useFeedback, useLoad } from '../ui.jsx';
import { STATUS_TONES } from './Dashboard.jsx';
import { QUOTE_STATUSES, QUOTE_STATUS_LABELS } from '../../../../shared/constants.js';
import { LEAD_TYPES, LEAD_TYPE_LABELS } from '../../../../shared/leads.js';

const LEAD_TONES = { quote: 'blue', audit: 'green', consultation: 'amber' };

const COLUMNS = [
  { key: 'created', label: 'Received' },
  { key: 'name', label: 'Name' },
  { key: 'type', label: 'Lead / topic' },
  { key: 'status', label: 'Status' },
];

export function Quotes() {
  const auth = useAuth();
  const feedback = useFeedback();
  const [params, setParams] = useSearchParams();
  const filters = {
    q: params.get('q') ?? '',
    type: params.get('type') ?? '',
    status: params.get('status') ?? '',
    assigned: params.get('assigned') ?? '',
    deleted: params.get('deleted') ?? '',
    sort: params.get('sort') ?? 'created',
    dir: params.get('dir') ?? 'desc',
    page: Number(params.get('page') ?? 1),
  };
  const [search, setSearch] = useState(filters.q);
  const key = params.toString();
  const { loading, data, error, reload } = useLoad(() => api.list(`/quotes${qs({ ...filters, pageSize: 20 })}`), [key]);
  const assignees = useLoad(() => api.get('/quotes/assignees'));
  const [exporting, setExporting] = useState(false);

  const update = (patch) => {
    const next = { ...filters, page: 1, ...patch };
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v && !(k === 'page' && v === 1) && !(k === 'sort' && v === 'created') && !(k === 'dir' && v === 'desc')) sp.set(k, String(v));
    setParams(sp);
  };

  // Debounced search.
  useEffect(() => {
    if (search === filters.q) return undefined;
    const t = setTimeout(() => update({ q: search }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function exportCsv() {
    setExporting(true);
    try {
      const res = await api.download(
        `/quotes/export.csv${qs({ q: filters.q, type: filters.type, status: filters.status, assigned: filters.assigned, sort: filters.sort, dir: filters.dir })}`,
      );
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = `quote-requests-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      feedback.success('CSV export downloaded.');
    } catch (err) {
      feedback.error(err);
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <PageTitle
        title="Quote requests"
        description="Requests submitted through the public quote form. They are private and visible only to authorised staff."
        actions={
          auth.can('quotes:export') ? (
            <Button icon={Download} busy={exporting} onClick={exportCsv}>
              Export CSV
            </Button>
          ) : null
        }
      />
      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Search">
            {(p) => <input {...p} type="search" placeholder="Name, email, details…" className={inputClass} value={search} onChange={(e) => setSearch(e.target.value)} />}
          </Field>
          <Field label="Lead type">
            {(p) => (
              <select {...p} className={inputClass} value={filters.type} onChange={(e) => update({ type: e.target.value })}>
                <option value="">All lead types</option>
                {LEAD_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {LEAD_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Status">
            {(p) => (
              <select {...p} className={inputClass} value={filters.status} onChange={(e) => update({ status: e.target.value })}>
                <option value="">Open and closed (no spam)</option>
                <option value="all">All including spam</option>
                {QUOTE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {QUOTE_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Assigned to">
            {(p) => (
              <select {...p} className={inputClass} value={filters.assigned} onChange={(e) => update({ assigned: e.target.value })}>
                <option value="">Anyone</option>
                <option value="none">Unassigned</option>
                {(assignees.data ?? []).map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Show">
            {(p) => (
              <select {...p} className={inputClass} value={filters.deleted} onChange={(e) => update({ deleted: e.target.value })}>
                <option value="">Active requests</option>
                <option value="only">Deleted (awaiting purge)</option>
              </select>
            )}
          </Field>
        </div>
      </Card>
      <ErrorNote error={error} onRetry={reload} />
      {loading ? (
        <Spinner />
      ) : data?.items.length ? (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-mist text-xs uppercase tracking-wide text-slate">
                <tr>
                  {COLUMNS.map((c) => {
                    const active = filters.sort === c.key;
                    return (
                      <th key={c.key} scope="col" className="px-4 py-2" aria-sort={active ? (filters.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                        <button
                          type="button"
                          className="inline-flex min-h-9 items-center gap-1 font-bold uppercase"
                          onClick={() => update({ sort: c.key, dir: active && filters.dir === 'desc' ? 'asc' : 'desc' })}
                        >
                          {c.label}
                          {active ? filters.dir === 'asc' ? <ArrowUp size={13} aria-hidden="true" /> : <ArrowDown size={13} aria-hidden="true" /> : null}
                        </button>
                      </th>
                    );
                  })}
                  <th scope="col" className="px-4 py-2">
                    Assigned
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((q) => (
                  <tr key={q.id} className="border-t border-line hover:bg-mist/70">
                    <td className="whitespace-nowrap px-4 py-2.5">{formatDate(q.createdAt)}</td>
                    <td className="px-4 py-2.5">
                      <Link to={`/admin/quotes/${q.id}`} className="font-bold text-blue-strong underline-offset-2 hover:underline">
                        {q.fullName}
                      </Link>
                      <span className="block text-xs text-slate">{q.email}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge tone={LEAD_TONES[q.leadType]}>{LEAD_TYPE_LABELS[q.leadType] ?? 'Quote request'}</Badge>
                      <span className="mt-1 block text-xs text-slate">{q.websiteUrl || q.projectType}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge tone={STATUS_TONES[q.status]}>{QUOTE_STATUS_LABELS[q.status]}</Badge>
                    </td>
                    <td className="px-4 py-2.5">{q.assigneeName ?? <span className="text-slate">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <EmptyState title="No quote requests match these filters.">New requests appear here as soon as someone submits the form on the website.</EmptyState>
      )}
      <Pagination meta={data?.meta} onPage={(page) => update({ page })} />
    </>
  );
}

function Row({ label, children }) {
  return (
    <div className="grid gap-1 border-t border-line py-2.5 first:border-t-0 sm:grid-cols-[11rem_minmax(0,1fr)]">
      <dt className="text-sm font-semibold text-slate">{label}</dt>
      <dd className="min-w-0 break-words text-sm">{children || <span className="text-slate">Not provided</span>}</dd>
    </div>
  );
}

export function QuoteDetail() {
  const { id } = useParams();
  const auth = useAuth();
  const feedback = useFeedback();
  const navigate = useNavigate();
  const { loading, data: quote, error, reload, setData } = useLoad(() => api.get(`/quotes/${id}`), [id]);
  const assignees = useLoad(() => api.get('/quotes/assignees'));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const canWrite = auth.can('quotes:write');

  if (loading) return <Spinner />;
  if (error) return <ErrorNote error={error} onRetry={reload} />;

  const patch = async (body, message) => {
    setBusy('patch');
    try {
      const updated = await api.patch(`/quotes/${id}`, body);
      setData((q) => ({ ...q, ...updated }));
      feedback.success(message);
    } catch (err) {
      feedback.error(err);
    } finally {
      setBusy('');
    }
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    setBusy('note');
    try {
      const created = await api.post(`/quotes/${id}/notes`, { body: note });
      setData((q) => ({ ...q, notes: [...q.notes, created] }));
      setNote('');
      feedback.success('Note added.');
    } catch (err) {
      feedback.error(err);
    } finally {
      setBusy('');
    }
  };

  const remove = async (permanent) => {
    const okay = await feedback.confirm({
      title: permanent ? 'Permanently delete this request?' : 'Delete this request?',
      message: permanent
        ? 'The request and its internal notes will be erased immediately. This cannot be undone.'
        : 'The request is moved to “Deleted” and is erased automatically after the retention period in Settings. Until then it can be restored.',
      confirmLabel: permanent ? 'Delete permanently' : 'Delete',
      danger: true,
    });
    if (!okay) return;
    try {
      await api.del(`/quotes/${id}${permanent ? '?permanent=1' : ''}`);
      feedback.success(permanent ? 'Request permanently deleted.' : 'Request deleted.');
      navigate('/admin/quotes');
    } catch (err) {
      feedback.error(err);
    }
  };

  const restore = async () => {
    try {
      await api.post(`/quotes/${id}/restore`);
      feedback.success('Request restored.');
      reload();
    } catch (err) {
      feedback.error(err);
    }
  };

  return (
    <>
      <p className="mb-3">
        <Link to="/admin/quotes" className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-blue-strong">
          <ArrowLeft size={15} aria-hidden="true" /> All quote requests
        </Link>
      </p>
      <PageTitle
        title={`Request from ${quote.fullName}`}
        description={`Received ${formatDate(quote.createdAt)}${quote.sourcePath ? ` from ${quote.sourcePath}` : ''}`}
        actions={<Badge tone={STATUS_TONES[quote.status]}>{QUOTE_STATUS_LABELS[quote.status]}</Badge>}
      />
      {quote.deletedAt ? (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#fedf89] bg-[#fffaeb] p-3 text-sm font-medium text-warning">
          This request was deleted on {formatDate(quote.deletedAt)} and will be purged by the retention job.
          {auth.can('quotes:delete') ? (
            <Button size="sm" icon={RotateCcw} onClick={restore}>
              Restore
            </Button>
          ) : null}
        </div>
      ) : null}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card title="Request details">
            <dl>
              <Row label="Full name">{quote.fullName}</Row>
              <Row label="Email">
                <a href={`mailto:${quote.email}`} className="font-semibold text-blue-strong underline">
                  {quote.email}
                </a>
              </Row>
              <Row label="Phone">
                {quote.phone ? (
                  <a href={`tel:${quote.phone.replace(/[^\d+]/g, '')}`} className="font-semibold text-blue-strong underline">
                    {quote.phone}
                  </a>
                ) : null}
              </Row>
              <Row label="Lead type">
                <Badge tone={LEAD_TONES[quote.leadType]}>{LEAD_TYPE_LABELS[quote.leadType] ?? 'Quote request'}</Badge>
              </Row>
              {quote.websiteUrl ? (
                <Row label="Website">
                  <a href={quote.websiteUrl} target="_blank" rel="noopener noreferrer nofollow" className="break-all font-semibold text-blue-strong underline">
                    {quote.websiteUrl}
                  </a>
                </Row>
              ) : null}
              {quote.extra?.instantCheck ? (
                <Row label="Instant check">
                  Score {quote.extra.instantCheck.score}/100
                  {quote.extra.instantCheck.failed?.length ? ` — to improve: ${quote.extra.instantCheck.failed.join(', ')}` : ''}
                </Row>
              ) : null}
              <Row label={quote.leadType === 'quote' ? 'Project type' : 'Topic'}>{quote.projectType}</Row>
              {quote.leadType === 'quote' ? (
                <>
                  <Row label="Budget range">{quote.budgetRange}</Row>
                  <Row label="Expected launch">{quote.expectedLaunch}</Row>
                </>
              ) : null}
              <Row label="Details">
                <span className="whitespace-pre-wrap">{quote.projectDetails}</span>
              </Row>
            </dl>
          </Card>
          <Card title="Internal notes">
            <p className="mb-3 text-xs text-slate">Notes are private to staff. They are never shown on the website or sent to the enquirer.</p>
            {quote.notes.length ? (
              <ul className="mb-4 space-y-3">
                {quote.notes.map((n) => (
                  <li key={n.id} className="rounded-lg border border-line bg-mist/60 p-3">
                    <p className="whitespace-pre-wrap text-sm">{n.body}</p>
                    <p className="mt-1 text-xs text-slate">
                      {n.author} · {formatDate(n.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mb-4 text-sm text-slate">No notes yet.</p>
            )}
            {canWrite && !quote.deletedAt ? (
              <form onSubmit={addNote} className="space-y-2">
                <Field label="Add a note">
                  {(p) => <textarea {...p} rows={3} maxLength={4000} className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} />}
                </Field>
                <Button type="submit" variant="primary" busy={busy === 'note'} disabled={!note.trim()}>
                  Add note
                </Button>
              </form>
            ) : null}
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Manage">
            <div className="space-y-4">
              <Field label="Status">
                {(p) => (
                  <select
                    {...p}
                    className={inputClass}
                    value={quote.status}
                    disabled={!canWrite || Boolean(quote.deletedAt) || busy === 'patch'}
                    onChange={(e) => patch({ status: e.target.value }, 'Status updated.')}
                  >
                    {QUOTE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {QUOTE_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field label="Assigned to">
                {(p) => (
                  <select
                    {...p}
                    className={inputClass}
                    value={quote.assignedTo ?? ''}
                    disabled={!canWrite || Boolean(quote.deletedAt) || busy === 'patch'}
                    onChange={(e) => patch({ assignedTo: e.target.value ? Number(e.target.value) : null }, 'Assignment updated.')}
                  >
                    <option value="">Unassigned</option>
                    {(assignees.data ?? []).map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <p className="text-xs text-slate">Last updated {formatDate(quote.updatedAt)}</p>
            </div>
          </Card>
          {auth.can('quotes:delete') ? (
            <Card title="Delete">
              <div className="flex flex-wrap gap-2">
                {!quote.deletedAt ? (
                  <Button variant="danger" icon={Trash2} onClick={() => remove(false)}>
                    Delete request
                  </Button>
                ) : null}
                {auth.can('quotes:purge') ? (
                  <Button variant="danger" icon={Trash2} onClick={() => remove(true)}>
                    Delete permanently
                  </Button>
                ) : null}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
