import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Search, Upload } from 'lucide-react';
import { api, qs } from '../api.js';
import { Button, ErrorNote, Modal, Pagination, Spinner, inputClass, useFeedback } from '../ui.jsx';

// id → media object, so pickers can show a thumbnail for values that are stored as a bare id.
const cache = new Map();
export function rememberMedia(media) {
  if (!media) return;
  if (Array.isArray(media)) media.forEach(rememberMedia);
  else if (media.id) cache.set(media.id, media);
}
export const cachedMedia = (id) => cache.get(id) ?? null;

export async function uploadMedia(file, extra = {}) {
  const form = new FormData();
  form.append('file', file);
  for (const [k, v] of Object.entries(extra)) form.append(k, v);
  const media = await api.upload('/media', form);
  rememberMedia(media);
  return media;
}

export const ACCEPT = 'image/jpeg,image/png,image/webp,image/avif';

// Gallery modal: search, paginate, upload a new image, pick one.
export function MediaPicker({ onPick, onClose }) {
  const feedback = useFeedback();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ loading: true, items: [], meta: null, error: null });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .list(`/media${qs({ q: query, page, pageSize: 18 })}`)
      .then(({ items, meta }) => {
        if (cancelled) return;
        rememberMedia(items);
        setState({ loading: false, items, meta, error: null });
      })
      .catch((error) => !cancelled && setState({ loading: false, items: [], meta: null, error }));
    return () => {
      cancelled = true;
    };
  }, [query, page]);

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const media = await uploadMedia(file);
      feedback.success('Image uploaded. Add alt text in the media library if it conveys information.');
      onPick(media);
    } catch (err) {
      feedback.error(err);
    } finally {
      setUploading(false);
    }
  }

  return (
    <Modal title="Choose an image" size="lg" onClose={onClose}>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search images"
            placeholder="Search by title, alt text or filename"
            className={`${inputClass} pl-9`}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <input ref={fileRef} type="file" accept={ACCEPT} className="sr-only" aria-label="Upload a new image" onChange={onFile} tabIndex={-1} />
        <Button variant="primary" icon={Upload} busy={uploading} onClick={() => fileRef.current?.click()}>
          Upload new
        </Button>
      </div>
      <ErrorNote error={state.error} />
      {state.loading ? (
        <Spinner />
      ) : state.items.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {state.items.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => onPick(item)} className="group block w-full rounded-lg border border-line bg-mist p-1 text-left hover:border-blue-strong">
                <img src={item.thumbUrl} alt={item.alt || item.title} loading="lazy" className="aspect-square w-full rounded object-cover" />
                <span className="mt-1 block truncate px-1 text-xs font-semibold">{item.title}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex flex-col items-center gap-2 p-8 text-center text-sm text-slate">
          <ImagePlus size={28} aria-hidden="true" />
          No images found. Upload a JPEG, PNG, WebP or AVIF file.
        </p>
      )}
      <Pagination meta={state.meta} onPage={setPage} />
    </Modal>
  );
}
