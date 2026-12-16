import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Button, Card, ErrorNote, Field, PageTitle, Spinner, inputClass, useFeedback } from '../ui.jsx';

function AuthFrame({ title, children }) {
  useEffect(() => {
    document.title = `${title} · Admin`;
  }, [title]);
  return (
    <div className="grid min-h-svh place-items-center bg-[#f1f5fa] p-4">
      <main className="w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
        <p className="mb-5 flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-extrabold">
          <img src="/tts-brand.svg" alt="" width="65" height="35"/>
          TopTechSolutions Admin
        </p>
        <h1 className="mb-4 text-2xl font-extrabold">{title}</h1>
        {children}
      </main>
    </div>
  );
}

export function Login({ ended = false }) {
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await auth.login(email, password);
    } catch (err) {
      setError(err);
      setPassword('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthFrame title="Sign in">
      {ended && !error ? <p className="mb-4 rounded-lg border border-[#b9d8f6] bg-ice p-3 text-sm font-medium">Your session has ended. Please sign in again.</p> : null}
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <ErrorNote error={error} />
        <Field label="Email address" required>
          {(p) => <input {...p} type="email" autoComplete="username" required className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />}
        </Field>
        <Field label="Password" required>
          {(p) => <input {...p} type="password" autoComplete="current-password" required className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />}
        </Field>
        <Button type="submit" variant="primary" busy={busy} className="w-full justify-center">
          Sign in
        </Button>
      </form>
      <p className="mt-4 text-xs text-slate">Forgotten your password? Ask a super admin to send you a reset link.</p>
    </AuthFrame>
  );
}

const PASSWORD_HELP = 'At least 12 characters, including a letter and a number or symbol.';

// Invitation / password-reset landing page (/admin/set-password?token=…).
export function SetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [info, setInfo] = useState({ loading: true, data: null, error: null });
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Remove the token from the address bar / history as soon as it has been read.
    window.history.replaceState(null, '', '/admin/set-password');
    api
      .get(`/auth/token/${encodeURIComponent(token)}`)
      .then((data) => setInfo({ loading: false, data, error: null }))
      .catch((err) => setInfo({ loading: false, data: null, error: err }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    if (password !== confirm) return setError({ message: 'The two passwords do not match.' });
    setBusy(true);
    setError(null);
    try {
      await api.post('/auth/set-password', { token, password });
      setDone(true);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
    return undefined;
  }

  if (info.loading)
    return (
      <AuthFrame title="Set your password">
        <Spinner />
      </AuthFrame>
    );
  if (done) {
    return (
      <AuthFrame title="Password saved">
        <p className="text-sm">Your password has been set. You can now sign in.</p>
        <a href="/admin" className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-blue-strong px-4 text-sm font-semibold text-white">
          Go to sign in
        </a>
      </AuthFrame>
    );
  }
  if (info.error) {
    return (
      <AuthFrame title="Link not valid">
        <ErrorNote error={info.error} />
        <p className="mt-3 text-sm">
          <Link to="/admin" className="font-semibold text-blue-strong underline">
            Back to sign in
          </Link>
        </p>
      </AuthFrame>
    );
  }
  return (
    <AuthFrame title={info.data.purpose === 'invite' ? 'Welcome — set your password' : 'Set a new password'}>
      <p className="mb-4 text-sm text-slate">
        Account: <strong className="text-navy">{info.data.email}</strong>
      </p>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <ErrorNote error={error} />
        <Field label="New password" help={PASSWORD_HELP} required>
          {(p) => <input {...p} type="password" autoComplete="new-password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} />}
        </Field>
        <Field label="Repeat new password" required>
          {(p) => <input {...p} type="password" autoComplete="new-password" className={inputClass} value={confirm} onChange={(e) => setConfirm(e.target.value)} />}
        </Field>
        <Button type="submit" variant="primary" busy={busy} className="w-full justify-center">
          Save password
        </Button>
      </form>
    </AuthFrame>
  );
}

export function Account() {
  const auth = useAuth();
  const feedback = useFeedback();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    if (form.newPassword !== form.confirm) return setError({ message: 'The two new passwords do not match.', fields: {} });
    setBusy(true);
    setError(null);
    try {
      auth.applySession(await api.post('/auth/change-password', { currentPassword: form.currentPassword, newPassword: form.newPassword }));
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
      feedback.success('Password changed. Your other sessions were signed out.');
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
    return undefined;
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <>
      <PageTitle title="Account" description={`Signed in as ${auth.user.email}.`} />
      <Card title="Change password" className="max-w-xl">
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <ErrorNote error={error && !Object.keys(error.fields ?? {}).length ? error : null} />
          <Field label="Current password" error={error?.fields?.currentPassword} required>
            {(p) => <input {...p} type="password" autoComplete="current-password" className={inputClass} value={form.currentPassword} onChange={set('currentPassword')} />}
          </Field>
          <Field label="New password" help={PASSWORD_HELP} error={error?.fields?.newPassword} required>
            {(p) => <input {...p} type="password" autoComplete="new-password" className={inputClass} value={form.newPassword} onChange={set('newPassword')} />}
          </Field>
          <Field label="Repeat new password" required>
            {(p) => <input {...p} type="password" autoComplete="new-password" className={inputClass} value={form.confirm} onChange={set('confirm')} />}
          </Field>
          <Button type="submit" variant="primary" busy={busy}>
            Change password
          </Button>
        </form>
      </Card>
    </>
  );
}
