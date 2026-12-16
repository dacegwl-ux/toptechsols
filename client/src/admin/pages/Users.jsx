import { useState } from 'react';
import { Copy, KeyRound, Trash2, UserPlus } from 'lucide-react';
import { api, qs } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, ErrorNote, Field, Modal, PageTitle, Pagination, Spinner, formatDate, inputClass, useFeedback, useLoad } from '../ui.jsx';
import { ROLES, ROLE_LABELS } from '../../../../shared/constants.js';

const ROLE_HELP = {
  super_admin: 'Everything, including users, settings and the audit log.',
  editor: 'Pages, portfolio, services, FAQs, tools, media, navigation and SEO. No access to quote requests.',
  leads_manager: 'Quote requests only (read, update, notes, export). No access to content.',
};

function LinkModal({ result, onClose }) {
  const feedback = useFeedback();
  return (
    <Modal
      title="One-time password link"
      size="sm"
      onClose={onClose}
      footer={
        <Button variant="primary" onClick={onClose}>
          Done
        </Button>
      }
    >
      <p className="text-sm">
        {result.emailSent ? 'The link was emailed to the user. ' : 'Email is not configured, so pass this link to the user through a secure channel. '}
        It works once and expires in {result.expiresInHours} hours. It is not shown again.
      </p>
      <textarea readOnly rows={3} aria-label="Password setup link" className={`${inputClass} mt-3 font-mono text-xs`} value={result.setupUrl} onFocus={(e) => e.target.select()} />
      <Button
        size="sm"
        icon={Copy}
        className="mt-2"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(result.setupUrl);
            feedback.success('Link copied.');
          } catch {
            feedback.toast('Copy failed — select the link and copy it manually.', 'error');
          }
        }}
      >
        Copy link
      </Button>
    </Modal>
  );
}

export function UsersPage() {
  const auth = useAuth();
  const feedback = useFeedback();
  const { loading, data, error, reload } = useLoad(() => api.get('/users'));
  const [inviting, setInviting] = useState(false);
  const [form, setForm] = useState({ email: '', name: '', role: 'editor' });
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState(null);

  async function invite(e) {
    e.preventDefault();
    setBusy(true);
    setFormError(null);
    try {
      const result = await api.post('/users', form);
      setInviting(false);
      setForm({ email: '', name: '', role: 'editor' });
      setLink(result);
      reload();
    } catch (err) {
      setFormError(err);
    } finally {
      setBusy(false);
    }
  }

  const update = async (user, patch, message) => {
    try {
      await api.patch(`/users/${user.id}`, patch);
      feedback.success(message);
      reload();
    } catch (err) {
      feedback.error(err);
      reload();
    }
  };

  const reset = async (user) => {
    if (
      !(await feedback.confirm({
        title: `Send ${user.email} a password link?`,
        message: 'A new one-time link is created and the user is signed out everywhere.',
        confirmLabel: 'Create link',
      }))
    )
      return;
    try {
      setLink(await api.post(`/users/${user.id}/reset-password`));
    } catch (err) {
      feedback.error(err);
    }
  };

  const remove = async (user) => {
    if (
      !(await feedback.confirm({
        title: `Delete ${user.email}?`,
        message: 'The account is removed permanently. Their past actions stay in the audit log.',
        confirmLabel: 'Delete user',
        danger: true,
      }))
    )
      return;
    try {
      await api.del(`/users/${user.id}`);
      feedback.success('User deleted.');
      reload();
    } catch (err) {
      feedback.error(err);
    }
  };

  return (
    <>
      <PageTitle
        title="Users"
        description="Who can sign in and what they can do. Role and status changes take effect immediately."
        actions={
          <Button variant="primary" icon={UserPlus} onClick={() => setInviting(true)}>
            Invite user
          </Button>
        }
      />
      <ErrorNote error={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : null}
      {data ? (
        <Card padded={false}>
          <ul className="divide-y divide-line">
            {data.map((u) => {
              const self = u.id === auth.user.id;
              return (
                <li key={u.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-bold">
                      {u.name || u.email}
                      {self ? <Badge tone="blue">You</Badge> : null}
                      {!u.active ? <Badge tone="red">Deactivated</Badge> : null}
                      {!u.hasPassword ? <Badge tone="amber">Invite pending</Badge> : null}
                      {u.locked ? <Badge tone="red">Locked</Badge> : null}
                    </p>
                    <p className="truncate text-xs text-slate">
                      {u.email} · last sign-in {formatDate(u.lastLoginAt)}
                    </p>
                  </div>
                  <select
                    aria-label={`Role for ${u.email}`}
                    className={`${inputClass} !w-auto`}
                    value={u.role}
                    disabled={self}
                    onChange={(e) => update(u, { role: e.target.value }, 'Role updated. The user must sign in again.')}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                  <Button size="sm" disabled={self} onClick={() => update(u, { active: !u.active }, u.active ? 'User deactivated and signed out.' : 'User activated.')}>
                    {u.active ? 'Deactivate' : 'Activate'}
                  </Button>
                  <Button size="sm" icon={KeyRound} disabled={!u.active} onClick={() => reset(u)}>
                    Password link
                  </Button>
                  <Button size="icon" variant="ghost" aria-label={`Delete ${u.email}`} disabled={self} onClick={() => remove(u)}>
                    <Trash2 size={15} className="text-danger" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        </Card>
      ) : null}
      <Card title="Roles" className="mt-5">
        <dl className="space-y-2 text-sm">
          {ROLES.map((r) => (
            <div key={r} className="grid gap-1 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <dt className="font-bold">{ROLE_LABELS[r]}</dt>
              <dd className="text-slate">{ROLE_HELP[r]}</dd>
            </div>
          ))}
        </dl>
      </Card>
      {inviting ? (
        <Modal title="Invite a user" size="sm" onClose={() => setInviting(false)}>
          <form onSubmit={invite} className="space-y-4" noValidate>
            <ErrorNote error={formError && !Object.keys(formError.fields ?? {}).length ? formError : null} />
            <Field label="Email address" required error={formError?.fields?.email}>
              {(p) => <input {...p} type="email" className={inputClass} value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />}
            </Field>
            <Field label="Name" error={formError?.fields?.name}>
              {(p) => <input {...p} className={inputClass} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />}
            </Field>
            <Field label="Role" help={ROLE_HELP[form.role]}>
              {(p) => (
                <select {...p} className={inputClass} value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <div className="flex justify-end gap-2">
              <Button onClick={() => setInviting(false)}>Cancel</Button>
              <Button type="submit" variant="primary" busy={busy}>
                Create invitation
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
      {link ? <LinkModal result={link} onClose={() => setLink(null)} /> : null}
    </>
  );
}

const RESOURCE_TYPES = ['auth', 'user', 'page', 'project', 'service', 'faq', 'tool', 'navigation', 'social_link', 'redirect', 'media', 'quote', 'settings'];

export function AuditPage() {
  const [page, setPage] = useState(1);
  const [resourceType, setResourceType] = useState('');
  const { loading, data, error, reload } = useLoad(() => api.list(`/audit${qs({ page, resourceType, pageSize: 50 })}`), [page, resourceType]);
  return (
    <>
      <PageTitle title="Audit log" description="Who changed what, and when. Passwords, tokens and other secrets are never recorded; long values are shortened." />
      <Card className="mb-4">
        <Field label="Filter by area" className="max-w-xs">
          {(p) => (
            <select
              {...p}
              className={inputClass}
              value={resourceType}
              onChange={(e) => {
                setResourceType(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Everything</option>
              {RESOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          )}
        </Field>
      </Card>
      <ErrorNote error={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : null}
      {data ? (
        <Card padded={false}>
          {data.items.length ? (
            <ul className="divide-y divide-line">
              {data.items.map((e) => (
                <li key={e.id} className="px-4 py-2.5 text-sm">
                  <details>
                    <summary className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="w-40 flex-none text-xs text-slate">{formatDate(e.createdAt)}</span>
                      <span className="font-mono text-xs font-bold">{e.action}</span>
                      <span className="text-slate">
                        {e.resourceType}
                        {e.resourceId ? ` #${e.resourceId}` : ''}
                      </span>
                      <span className="ml-auto truncate text-xs">{e.actor}</span>
                    </summary>
                    {e.detail ? (
                      <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-mist p-3 text-xs">{JSON.stringify(e.detail, null, 2)}</pre>
                    ) : (
                      <p className="mt-1 text-xs text-slate">No further detail.</p>
                    )}
                  </details>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-sm text-slate">No activity recorded for this filter.</p>
          )}
        </Card>
      ) : null}
      <Pagination meta={data?.meta} onPage={setPage} />
    </>
  );
}
