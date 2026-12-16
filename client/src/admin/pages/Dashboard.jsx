import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Card, EmptyState, ErrorNote, PageTitle, Spinner, formatDate, useLoad } from '../ui.jsx';
import { QUOTE_STATUS_LABELS } from '../../../../shared/constants.js';

export const STATUS_TONES = { new: 'blue', contacted: 'amber', in_progress: 'amber', closed: 'green', spam: 'neutral' };

function StatTile({ label, value, hint, to }) {
  const body = (
    <>
      <p className="text-sm font-semibold text-slate">{label}</p>
      <p className="mt-1 font-[family-name:var(--font-heading)] text-3xl font-extrabold tabular-nums">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-slate">{hint}</p> : null}
    </>
  );
  const cls = 'block rounded-xl border border-line bg-white p-4 shadow-[0_1px_3px_rgb(11_31_58_/_6%)]';
  return to ? (
    <Link to={to} className={`${cls} transition hover:border-blue-strong`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

// Single-series column chart (one hue, thin bars, rounded data-ends on a baseline, hover/focus
// tooltip) with a table view of the same numbers for assistive technology.
function DailyBars({ data }) {
  const [active, setActive] = useState(null);
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const fmt = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const current = active === null ? null : data[active];
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="min-h-5 font-semibold" aria-live="off">
          {current ? (
            <>
              {fmt(current.day)}: <span className="tabular-nums">{current.count}</span> request{current.count === 1 ? '' : 's'}
            </>
          ) : (
            <span className="text-slate">
              {total} request{total === 1 ? '' : 's'} in the last 30 days
            </span>
          )}
        </p>
        <p className="text-xs text-slate">Peak per day: {max === 1 && total === 0 ? 0 : max}</p>
      </div>
      <div
        className="mt-3 flex h-36 items-end gap-0.5 border-b border-[#b9cbe0]"
        role="img"
        aria-label={`Quote requests per day for the last 30 days. ${total} in total. The table below lists each day.`}
        onMouseLeave={() => setActive(null)}
      >
        {data.map((d, i) => (
          <div key={d.day} className="flex h-full flex-1 cursor-default items-end" onMouseEnter={() => setActive(i)}>
            <div
              className={`w-full rounded-t-[4px] transition-colors ${active === i ? 'bg-navy' : 'bg-blue-strong'}`}
              style={{ height: d.count ? `${Math.max(4, (d.count / max) * 100)}%` : '0%' }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-slate">
        <span>{fmt(data[0].day)}</span>
        <span>{fmt(data[Math.floor(data.length / 2)].day)}</span>
        <span>{fmt(data[data.length - 1].day)}</span>
      </div>
      <details className="mt-3 text-sm">
        <summary className="inline-flex min-h-9 items-center font-semibold text-blue-strong">Show as table</summary>
        <div className="mt-2 max-h-56 overflow-y-auto rounded-lg border border-line">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-mist">
              <tr>
                <th scope="col" className="px-3 py-1.5">
                  Day (UTC)
                </th>
                <th scope="col" className="px-3 py-1.5 text-right">
                  Requests
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.day} className="border-t border-line">
                  <td className="px-3 py-1">{d.day}</td>
                  <td className="px-3 py-1 text-right tabular-nums">{d.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

export function Dashboard() {
  const auth = useAuth();
  const { loading, data, error, reload } = useLoad(() => api.get('/dashboard'));
  if (loading) return <Spinner />;
  if (error) return <ErrorNote error={error} onRetry={reload} />;
  const { quotes, content } = data;
  return (
    <>
      <PageTitle title="Dashboard" description={`Welcome back${auth.user.name ? `, ${auth.user.name}` : ''}. Every figure below is read live from the database.`} />
      {quotes ? (
        <div className="mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatTile label="All requests" value={quotes.total} hint="excluding spam" to="/admin/quotes?status=all" />
            {['new', 'contacted', 'in_progress', 'closed'].map((s) => (
              <StatTile key={s} label={QUOTE_STATUS_LABELS[s]} value={quotes.byStatus[s]} to={`/admin/quotes?status=${s}`} />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <Card title="Quote requests per day">
              <DailyBars data={quotes.perDay} />
            </Card>
            <Card
              title="Recent requests"
              actions={
                <Link to="/admin/quotes" className="text-sm font-semibold text-blue-strong underline">
                  View all
                </Link>
              }
              padded={false}
            >
              {quotes.recent.length ? (
                <ul className="divide-y divide-line">
                  {quotes.recent.map((q) => (
                    <li key={q.id}>
                      <Link to={`/admin/quotes/${q.id}`} className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-mist sm:px-5">
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{q.fullName}</span>
                          <span className="block truncate text-xs text-slate">
                            {q.projectType} · {formatDate(q.createdAt)}
                          </span>
                        </span>
                        <Badge tone={STATUS_TONES[q.status]}>{QUOTE_STATUS_LABELS[q.status]}</Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="p-5 text-sm text-slate">No quote requests yet. They will appear here as soon as someone submits the form.</p>
              )}
            </Card>
          </div>
        </div>
      ) : null}
      {content ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatTile label="Published pages" value={content.pages.published} hint={`of ${content.pages.total}`} to="/admin/pages" />
            <StatTile label="Pages with draft changes" value={content.pages.withDraftChanges} to="/admin/pages" />
            <StatTile label="Published projects" value={content.projects.published} hint={`of ${content.projects.total}`} to="/admin/projects" />
            <StatTile label="Published FAQs" value={content.faqs.published} hint={`of ${content.faqs.total}`} to="/admin/faqs" />
            <StatTile label="Media items" value={content.media.total} to="/admin/media" />
            <StatTile label="Scheduled articles" value={content.articles?.scheduled ?? 0} hint={`${content.articles?.published ?? 0} published`} to="/admin/articles" />
          </div>
          <Card title="Draft changes waiting to be published" padded={false}>
            {content.draftPages.length ? (
              <ul className="divide-y divide-line">
                {content.draftPages.map((p) => (
                  <li key={p.id}>
                    <Link to={`/admin/pages/${p.id}`} className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-mist sm:px-5">
                      <span className="font-semibold">{p.title}</span>
                      <span className="text-xs text-slate">Draft saved {formatDate(p.draftUpdatedAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-5 text-sm text-slate">Everything is published — there are no unpublished draft changes.</p>
            )}
          </Card>
        </div>
      ) : null}
      {!quotes && !content ? <EmptyState title="Nothing to show for your role." /> : null}
    </>
  );
}
