import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { CircleCheck, CircleX, Info, LoaderCircle, TriangleAlert, X } from 'lucide-react';

/* ----------------------------- Primitives ----------------------------- */

export const cx = (...parts) => parts.filter(Boolean).join(' ');

export function Button({ variant = 'secondary', size = 'md', busy = false, icon: IconComponent, children, className, ...rest }) {
  const variants = {
    primary: 'bg-blue-strong text-white hover:bg-[#0a55b3] border-transparent',
    secondary: 'bg-white text-navy border-line hover:bg-ice',
    danger: 'bg-white text-danger border-danger/40 hover:bg-[#fef3f2]',
    ghost: 'bg-transparent text-navy border-transparent hover:bg-ice',
  };
  const sizes = { md: 'min-h-10 px-4 text-sm', sm: 'min-h-9 px-3 text-sm', icon: 'h-10 w-10 justify-center' };
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || busy}
      className={cx(
        'inline-flex items-center gap-2 rounded-lg border font-semibold transition disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        sizes[size],
        className,
      )}
    >
      {busy ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" /> : IconComponent ? <IconComponent size={16} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export const inputClass =
  'block w-full min-h-10 rounded-lg border border-[#b9cbe0] bg-white px-3 py-2 text-sm text-navy placeholder:text-[#5b6b82] focus:border-blue focus:outline-none focus:ring-2 focus:ring-blue/30 disabled:bg-mist';

export function Field({ label, help, error, required, children, className }) {
  const id = useId();
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={id} className="mb-1 block text-sm font-semibold">
          {label}
          {required ? <span className="text-danger"> *</span> : null}
        </label>
      ) : null}
      {typeof children === 'function'
        ? children({ id, 'aria-invalid': error ? 'true' : undefined, 'aria-describedby': error ? `${id}-e` : help ? `${id}-h` : undefined })
        : children}
      {help && !error ? (
        <p id={`${id}-h`} className="mt-1 text-xs text-slate">
          {help}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-e`} className="mt-1 text-xs font-semibold text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Toggle({ checked, onChange, label, disabled }) {
  return (
    <label className={cx('inline-flex min-h-10 items-center gap-3 text-sm font-semibold', disabled && 'opacity-60')}>
      <span className="relative inline-block h-6 w-11 flex-none">
        <input
          type="checkbox"
          className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
          checked={Boolean(checked)}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="absolute inset-0 rounded-full bg-[#9fb0c5] transition peer-checked:bg-blue-strong peer-focus-visible:ring-2 peer-focus-visible:ring-blue peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
      {label}
    </label>
  );
}

export function Card({ title, actions, children, className, padded = true }) {
  return (
    <section className={cx('rounded-xl border border-line bg-white shadow-[0_1px_3px_rgb(11_31_58_/_6%)]', className)}>
      {title || actions ? (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          {title ? <h2 className="text-base font-extrabold">{title}</h2> : <span />}
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className={padded ? 'p-4 sm:p-5' : ''}>{children}</div>
    </section>
  );
}

const BADGES = {
  neutral: 'bg-[#eef2f7] text-[#344255] border-[#d5dde8]',
  blue: 'bg-ice text-[#0a4fa8] border-[#b9d8f6]',
  green: 'bg-[#ecfdf3] text-success border-[#abefc6]',
  amber: 'bg-[#fffaeb] text-warning border-[#fedf89]',
  red: 'bg-[#fef3f2] text-danger border-[#fecdca]',
};
export function Badge({ tone = 'neutral', children }) {
  return <span className={cx('inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-bold', BADGES[tone])}>{children}</span>;
}

export function PageTitle({ title, description, actions }) {
  useEffect(() => {
    document.title = `${title} · Admin`;
  }, [title]);
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-slate">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Spinner({ label = 'Loading…' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 p-8 text-sm text-slate">
      <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
      {label}
    </div>
  );
}

export function EmptyState({ title, children }) {
  return (
    <div className="rounded-xl border border-dashed border-[#b9cbe0] bg-white p-8 text-center">
      <p className="font-bold">{title}</p>
      {children ? <div className="mt-1 text-sm text-slate">{children}</div> : null}
    </div>
  );
}

export function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-lg border border-danger/30 bg-[#fef3f2] p-3 text-sm font-medium text-danger">
      <TriangleAlert size={16} aria-hidden="true" />
      <span className="flex-1">{error.message || String(error)}</span>
      {onRetry ? (
        <Button size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between gap-3 text-sm">
      <p className="text-slate">
        Page {meta.page} of {meta.totalPages} · {meta.total} total
      </p>
      <div className="flex gap-2">
        <Button size="sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
          Previous
        </Button>
        <Button size="sm" disabled={meta.page >= meta.totalPages} onClick={() => onPage(meta.page + 1)}>
          Next
        </Button>
      </div>
    </nav>
  );
}

export const formatDate = (value, withTime = true) => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' });
};

/* ------------------------------- Modal -------------------------------- */

export function Modal({ title, onClose, children, footer, size = 'md' }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const previous = document.activeElement;
    const node = ref.current;
    const focusables = () =>
      node.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]',
      );
    (focusables()[0] ?? node).focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      } else if (e.key === 'Tab') {
        const list = [...focusables()];
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    node.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      node.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const widths = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-5xl' };
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-navy/50 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <m.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15 }}
        className={cx('flex max-h-[92svh] w-full flex-col rounded-t-2xl bg-white shadow-[var(--shadow-lift)] outline-none sm:rounded-2xl', widths[size])}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 id={titleId} className="text-lg font-extrabold">
            {title}
          </h2>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </Button>
        </header>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer ? <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3">{footer}</footer> : null}
      </m.div>
    </div>
  );
}

/* ------------------------ Toasts and confirmation ---------------------- */

const FeedbackContext = createContext(null);
export const useFeedback = () => useContext(FeedbackContext);

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const toast = useCallback(
    (message, tone = 'success') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((list) => [...list.slice(-3), { id, message, tone }]);
      setTimeout(() => dismiss(id), tone === 'error' ? 9000 : 5000);
    },
    [dismiss],
  );
  const confirm = useCallback((options) => new Promise((resolve) => setConfirmState({ ...options, resolve })), []);
  const value = useMemo(() => ({ toast, confirm, success: (msg) => toast(msg, 'success'), error: (err) => toast(err?.message || String(err), 'error') }), [toast, confirm]);

  const close = (result) => {
    confirmState.resolve(result);
    setConfirmState(null);
  };
  const ICONS = { success: CircleCheck, error: CircleX, info: Info };
  const TONES = { success: 'border-[#abefc6] text-success', error: 'border-[#fecdca] text-danger', info: 'border-[#b9d8f6] text-[#0a4fa8]' };

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      {/* Live region: save / publish / failure feedback is announced to assistive technology. */}
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-[min(92vw,24rem)] flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => {
            const IconComponent = ICONS[t.tone] ?? Info;
            return (
              <m.div
                key={t.id}
                role={t.tone === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={cx('pointer-events-auto flex items-start gap-2 rounded-xl border bg-white p-3 text-sm font-semibold shadow-[var(--shadow-lift)]', TONES[t.tone])}
              >
                <IconComponent size={18} className="mt-0.5 flex-none" aria-hidden="true" />
                <span className="flex-1 text-navy">{t.message}</span>
                <button type="button" aria-label="Dismiss" className="rounded p-0.5 text-slate hover:bg-ice" onClick={() => dismiss(t.id)}>
                  <X size={16} aria-hidden="true" />
                </button>
              </m.div>
            );
          })}
        </AnimatePresence>
      </div>
      {confirmState ? (
        <Modal
          size="sm"
          title={confirmState.title}
          onClose={() => close(false)}
          footer={
            <>
              <Button onClick={() => close(false)}>{confirmState.cancelLabel ?? 'Cancel'}</Button>
              <Button variant={confirmState.danger ? 'danger' : 'primary'} onClick={() => close(true)}>
                {confirmState.confirmLabel ?? 'Confirm'}
              </Button>
            </>
          }
        >
          <p className="text-sm text-slate">{confirmState.message}</p>
        </Modal>
      ) : null}
    </FeedbackContext.Provider>
  );
}

/* --------------------------- Unsaved changes --------------------------- */

const UnsavedContext = createContext({ current: false });

export function UnsavedProvider({ children }) {
  const ref = useRef(false);
  return <UnsavedContext.Provider value={ref}>{children}</UnsavedContext.Provider>;
}

// Marks the current screen as having unsaved changes: warns on tab close/reload and on in-app navigation.
export function useUnsavedChanges(dirty) {
  const ref = useContext(UnsavedContext);
  useEffect(() => {
    ref.current = dirty;
    if (!dirty) return undefined;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => {
      ref.current = false;
      window.removeEventListener('beforeunload', handler);
    };
  }, [dirty, ref]);
}

export function useLeaveGuard() {
  const ref = useContext(UnsavedContext);
  return useCallback(
    (e) => {
      if (ref.current && !window.confirm('You have unsaved changes. Leave this page and discard them?')) {
        e.preventDefault();
        return false;
      }
      ref.current = false;
      return true;
    },
    [ref],
  );
}

/* ------------------------------ Data hook ------------------------------ */

export function useLoad(loader, deps = []) {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    loader()
      .then((data) => !cancelled && setState({ loading: false, data, error: null }))
      .catch((error) => !cancelled && setState({ loading: false, data: null, error }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  const reload = useCallback(() => setTick((n) => n + 1), []);
  const setData = useCallback((data) => setState((s) => ({ ...s, data: typeof data === 'function' ? data(s.data) : data })), []);
  return { ...state, reload, setData };
}
