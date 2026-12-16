import { useEffect, useRef, useState } from 'react';
import { RefreshCw, RotateCcw, Trash2, Upload } from 'lucide-react';
import { api, qs } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, EmptyState, ErrorNote, Field, Modal, PageTitle, Pagination, Spinner, formatDate, inputClass, useFeedback, useLoad } from '../ui.jsx';
import { ACCEPT, rememberMedia, uploadMedia } from '../components/MediaPicker.jsx';

const kb = (bytes) => (bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

function MediaDetail({ id, canWrite, onClose, onChanged }) {
  const feedback = useFeedback();
  const { loading, data: item, error, reload } = useLoad(() => api.get(`/media/${id}`), [id]);
  const [form, setForm] = useState({ title: '', altText: '' });
  const [busy, setBusy] = useState('');
  const fileRef = useRef(null);

  useEffect(() => {
    if (item) setForm({ title: item.title, altText: item.alt });
  }, [item]);

  async function save(e) {
    e.preventDefault();
    setBusy('save');
    try {
      rememberMedia(await api.patch(`/media/${id}`, form));
      feedback.success('Image details saved.');
      onChanged();
      reload();
    } catch (err) {
      feedback.error(err);
    } finally {
      setBusy('');
    }
  }

  async function replace(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy('replace');
    try {
      const fd = new FormData();
      fd.append('file', file);
      rememberMedia(await api.upload(`/media/${id}/replace`, fd));
      feedback.success('File replaced. Every place that uses this image now shows the new file.');
      onChanged();
      reload();
    } catch (err) {
      feedback.error(err);
    } finally {
      setBusy('');
    }
  }

  async function remove() {
    const used = item.usage.length > 0;
    const okay = await feedback.confirm({
      title: used ? 'This image is in use' : 'Delete this image?',
      message: used
        ? `It is used in ${item.usage.length} place(s). It will be hidden from the library but its files are kept so those pages do not break. Remove it from that content first to delete it completely.`
        : 'The image and all of its generated sizes are deleted permanently.',
      confirmLabel: used ? 'Hide from library' : 'Delete permanently',
      danger: true,
    });
    if (!okay) return;
    try {
      const result = await api.del(`/media/${id}`);
      feedback.success(result.removed ? 'Image deleted.' : 'Image hidden from the library (still used by content).');
      onChanged();
      onClose();
    } catch (err) {
      feedback.error(err);
    }
  }

  async function restore() {
    try {
      await api.post(`/media/${id}/restore`);
      feedback.success('Image restored to the library.');
      onChanged();
      reload();
    } catch (err) {
      feedback.error(err);
    }
  }

  return (
    <Modal title="Image details" size="lg" onClose={onClose}>
      {loading && !item ? <Spinner /> : null}
      <ErrorNote error={error} onRetry={reload} />
      {item ? (
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <img src={item.url} alt={item.alt} className="max-h-80 w-full rounded-lg border border-line bg-mist object-contain" />
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
              <dt className="font-semibold text-slate">Size</dt>
              <dd>
                {item.width} × {item.height}px · {kb(item.bytes)} (optimised WebP)
              </dd>
              <dt className="font-semibold text-slate">Variants</dt>
              <dd>{item.sources.map((s) => `${s.type.replace('image/', '').toUpperCase()} ×${s.srcset.split(',').length}`).join(', ')} + thumbnail</dd>
              <dt className="font-semibold text-slate">Uploaded as</dt>
              <dd className="break-all">
                {item.originalFilename} ({item.sourceMimeType})
              </dd>
              <dt className="font-semibold text-slate">Added</dt>
              <dd>
                {formatDate(item.createdAt)} · version {item.version}
              </dd>
              <dt className="font-semibold text-slate">File URL</dt>
              <dd className="break-all font-mono">{item.url}</dd>
            </dl>
          </div>
          <div className="space-y-4">
            {item.deletedAt ? (
              <p className="rounded-lg border border-[#fedf89] bg-[#fffaeb] p-3 text-sm font-medium text-warning">
                Hidden from the library on {formatDate(item.deletedAt)} because it is still used by content.
              </p>
            ) : null}
            <form onSubmit={save} className="space-y-3">
              <Field label="Title" required>
                {(p) => (
                  <input
                    {...p}
                    className={inputClass}
                    maxLength={255}
                    disabled={!canWrite}
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  />
                )}
              </Field>
              <Field label="Default alt text" help="A short description of what the image shows. It is used wherever no specific alt text is set.">
                {(p) => (
                  <textarea
                    {...p}
                    rows={3}
                    maxLength={500}
                    className={inputClass}
                    disabled={!canWrite}
                    value={form.altText}
                    onChange={(e) => setForm((f) => ({ ...f, altText: e.target.value }))}
                  />
                )}
              </Field>
              {canWrite ? (
                <Button type="submit" variant="primary" busy={busy === 'save'}>
                  Save details
                </Button>
              ) : null}
            </form>
            <div>
              <p className="text-sm font-bold">Where it is used</p>
              {item.usage.length ? (
                <ul className="mt-1 list-disc pl-5 text-sm">
                  {item.usage.map((u, i) => (
                    <li key={i}>{u.label}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-slate">Not used anywhere.</p>
              )}
            </div>
            {canWrite ? (
              <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                <input ref={fileRef} type="file" accept={ACCEPT} className="sr-only" tabIndex={-1} aria-label="Replace file" onChange={replace} />
                <Button icon={RefreshCw} busy={busy === 'replace'} onClick={() => fileRef.current?.click()}>
                  Replace file
                </Button>
                {item.deletedAt ? (
                  <Button icon={RotateCcw} onClick={restore}>
                    Restore to library
                  </Button>
                ) : null}
                <Button variant="danger" icon={Trash2} onClick={remove}>
                  Delete
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

export function MediaLibrary() {
  const auth = useAuth();
  const feedback = useFeedback();
  const canWrite = auth.can('media:write');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [deleted, setDeleted] = useState('');
  const [openId, setOpenId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const { loading, data, error, reload } = useLoad(() => api.list(`/media${qs({ q: query, page, deleted, pageSize: 24 })}`), [query, page, deleted]);

  async function onFiles(e) {
    const files = [...(e.target.files ?? [])];
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    let okCount = 0;
    for (const file of files) {
      try {
        await uploadMedia(file);
        okCount += 1;
      } catch (err) {
        feedback.toast(`${file.name}: ${err.message}`, 'error');
      }
    }
    setUploading(false);
    if (okCount) feedback.success(`${okCount} image${okCount === 1 ? '' : 's'} uploaded and optimised. Add alt text for each one.`);
    setPage(1);
    reload();
  }

  return (
    <>
      <PageTitle
        title="Media library"
        description="JPEG, PNG, WebP and AVIF images. Uploads are checked, stripped of metadata and converted to responsive WebP/AVIF sizes. SVG and other file types are not accepted."
        actions={
          canWrite ? (
            <>
              <input ref={fileRef} type="file" accept={ACCEPT} multiple className="sr-only" tabIndex={-1} aria-label="Upload images" onChange={onFiles} />
              <Button variant="primary" icon={Upload} busy={uploading} onClick={() => fileRef.current?.click()}>
                Upload images
              </Button>
            </>
          ) : null
        }
      />
      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
          <Field label="Search">
            {(p) => (
              <input
                {...p}
                type="search"
                className={inputClass}
                placeholder="Title, alt text or filename"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            )}
          </Field>
          <Field label="Show">
            {(p) => (
              <select
                {...p}
                className={inputClass}
                value={deleted}
                onChange={(e) => {
                  setDeleted(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Library</option>
                <option value="only">Hidden (still in use)</option>
              </select>
            )}
          </Field>
        </div>
      </Card>
      <ErrorNote error={error} onRetry={reload} />
      {loading && !data ? <Spinner /> : null}
      {data && !data.items.length ? <EmptyState title="No images found.">Upload an image to get started.</EmptyState> : null}
      {data?.items.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {data.items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setOpenId(item.id)}
                className="block w-full rounded-xl border border-line bg-white p-1.5 text-left shadow-[0_1px_3px_rgb(11_31_58_/_6%)] hover:border-blue-strong"
              >
                <img src={item.thumbUrl} alt={item.alt || item.title} loading="lazy" className="aspect-square w-full rounded-lg bg-mist object-cover" />
                <span className="mt-1.5 block truncate px-1 text-sm font-semibold">{item.title}</span>
                <span className="flex items-center justify-between gap-1 px-1 pb-0.5 text-xs text-slate">
                  {item.width}×{item.height}
                  {!item.alt ? <Badge tone="amber">No alt text</Badge> : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <Pagination meta={data?.meta} onPage={setPage} />
      {openId ? <MediaDetail id={openId} canWrite={canWrite} onClose={() => setOpenId(null)} onChanged={reload} /> : null}
    </>
  );
}
