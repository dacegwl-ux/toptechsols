import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, CircleAlert, Download, ImagePlus, LoaderCircle, Upload, X } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, ErrorNote, PageTitle, Spinner, cx, useFeedback, useLoad } from '../ui.jsx';
import { ACCEPT } from '../components/MediaPicker.jsx';
import { matchSlot } from '../../../../shared/imageSlots.js';

// Bulk image upload: choose every generated image at once. Each file is matched to its place on the
// site by its file name (the names from the image list workbook), then uploaded one by one.

const ACCEPT_EXT = /\.(jpe?g|png|webp|avif)$/i;

function csvOf(slots) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['#', 'File name', 'Group', 'Card', 'Size', 'Has image now', 'Goes to'].map(esc).join(',')];
  for (const s of slots) rows.push([s.n, s.file, s.group, s.card, s.size, s.current ? 'yes' : 'no', s.places.join(' | ')].map(esc).join(','));
  return rows.join('\r\n');
}

function StatusIcon({ status }) {
  if (status === 'done') return <CheckCircle2 size={18} className="text-success" aria-label="Uploaded" />;
  if (status === 'failed' || status === 'unmatched') return <CircleAlert size={18} className="text-danger" aria-label="Problem" />;
  if (status === 'uploading') return <LoaderCircle size={18} className="animate-spin text-blue-strong" aria-label="Uploading" />;
  return <span className="inline-block h-[18px] w-[18px] rounded-full border-2 border-line" aria-label="Waiting" />;
}

export function BulkImages() {
  const auth = useAuth();
  const feedback = useFeedback();
  const canWrite = auth.can('media:write') && auth.can('content:publish');
  const { loading, data: slots, error, reload } = useLoad(() => api.get('/media/slots'), []);
  const [queue, setQueue] = useState([]);
  const [running, setRunning] = useState(false);
  const [drag, setDrag] = useState(false);
  const [onlyMissing, setOnlyMissing] = useState(false);
  const inputRef = useRef(null);
  const urls = useRef([]);

  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  function addFiles(list) {
    const files = [...list].filter((f) => ACCEPT_EXT.test(f.name) || ACCEPT.split(',').includes(f.type));
    const skipped = list.length - files.length;
    if (skipped) feedback.error(`${skipped} file${skipped > 1 ? 's were' : ' was'} skipped: only JPEG, PNG, WebP and AVIF images can be uploaded.`);
    setQueue((prev) => {
      const next = prev.filter((row) => row.status !== 'done');
      for (const file of files) {
        const slot = matchSlot(file.name);
        const preview = URL.createObjectURL(file);
        urls.current.push(preview);
        // A newer file for the same place replaces the older one in the list.
        const same = slot ? next.findIndex((r) => r.slot?.key === slot.key) : -1;
        const row = { id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`, file, slot, preview, status: slot ? 'ready' : 'unmatched', message: '', places: [] };
        if (same >= 0) next[same] = row;
        else next.push(row);
      }
      return next;
    });
  }

  const ready = queue.filter((r) => r.status === 'ready' || r.status === 'failed');
  const done = queue.filter((r) => r.status === 'done').length;
  const total = queue.filter((r) => r.slot).length;
  const unmatched = queue.filter((r) => !r.slot).length;

  async function uploadAll() {
    setRunning(true);
    let ok = 0;
    let failed = 0;
    for (const row of ready) {
      setQueue((q) => q.map((r) => (r.id === row.id ? { ...r, status: 'uploading', message: '' } : r)));
      try {
        const form = new FormData();
        form.append('file', row.file);
        const result = await api.upload(`/media/slots/${encodeURIComponent(row.slot.key)}`, form);
        ok += 1;
        setQueue((q) => q.map((r) => (r.id === row.id ? { ...r, status: 'done', places: result.places } : r)));
      } catch (err) {
        failed += 1;
        setQueue((q) => q.map((r) => (r.id === row.id ? { ...r, status: 'failed', message: err.message } : r)));
        if (err.status === 429 || err.status === 401) break;
      }
    }
    setRunning(false);
    reload();
    if (failed) feedback.error(`${ok} image${ok === 1 ? '' : 's'} uploaded, ${failed} failed. Check the list below.`);
    else if (ok) feedback.success(`${ok} image${ok === 1 ? '' : 's'} uploaded and placed on the site.`);
  }

  function download() {
    const blob = new Blob(['﻿' + csvOf(slots || [])], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'image-file-names.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const groups = useMemo(() => {
    const out = new Map();
    for (const s of slots || []) {
      if (onlyMissing && s.current) continue;
      if (!out.has(s.group)) out.set(s.group, []);
      out.get(s.group).push(s);
    }
    return [...out];
  }, [slots, onlyMissing]);
  const have = (slots || []).filter((s) => s.current).length;

  return (
    <div className="space-y-5">
      <PageTitle
        title="Bulk image upload"
        description="Upload all your generated images at once. Name each file as in the image list (for example services-digital-marketing.png). Each image is placed on every page where that card appears, and the live site updates straight away."
        actions={
          slots ? (
            <Button icon={Download} onClick={download}>
              Download file-name list
            </Button>
          ) : null
        }
      />

      {canWrite ? (
        <Card title="1. Choose images">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              if (!running) addFiles(e.dataTransfer.files);
            }}
            className={cx('flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 text-center transition', drag ? 'border-blue-strong bg-ice' : 'border-[#b9cbe0] bg-[#f8fafc]')}
          >
            <ImagePlus size={34} className="text-blue-strong" aria-hidden="true" />
            <p className="font-bold">Drag and drop all your images here</p>
            <p className="text-sm text-slate">JPEG, PNG, WebP or AVIF. You can select many files at once. Numbers at the start of a name (“16-…”) and “(1)” at the end are ignored.</p>
            <Button variant="primary" icon={Upload} disabled={running} onClick={() => inputRef.current?.click()}>
              Select images
            </Button>
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              multiple
              className="sr-only"
              aria-label="Select images"
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = '';
              }}
            />
          </div>
        </Card>
      ) : (
        <ErrorNote error={{ message: 'You need permission to upload media and publish pages to use bulk upload.' }} />
      )}

      {queue.length > 0 ? (
        <Card
          title={`2. Check and upload (${total} matched${unmatched ? `, ${unmatched} not matched` : ''})`}
          actions={
            <>
              <Button variant="ghost" disabled={running} onClick={() => setQueue([])}>
                Clear list
              </Button>
              <Button variant="primary" icon={Upload} busy={running} disabled={!ready.length} onClick={uploadAll}>
                {running ? `Uploading ${done + 1} of ${total}…` : ready.length ? `Upload ${ready.length} image${ready.length === 1 ? '' : 's'}` : 'All uploaded'}
              </Button>
            </>
          }
          padded={false}
        >
          {running || done ? (
            <div className="px-4 pt-4 sm:px-5" aria-live="polite">
              <div className="h-2 overflow-hidden rounded-full bg-[#e6edf5]">
                <div className="h-full rounded-full bg-blue-strong transition-all" style={{ width: `${total ? Math.round((done / total) * 100) : 0}%` }} />
              </div>
              <p className="mt-1.5 text-xs text-slate">
                {done} of {total} uploaded
              </p>
            </div>
          ) : null}
          <ul className="divide-y divide-line">
            {queue.map((row) => (
              <li key={row.id} className="flex items-start gap-3 px-4 py-3 sm:px-5">
                <img src={row.preview} alt="" className="h-14 w-20 flex-none rounded-md border border-line bg-[#f1f5f9] object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold" title={row.file.name}>
                    {row.file.name}
                  </p>
                  {row.slot ? (
                    <p className="text-sm text-slate">
                      → <span className="font-semibold text-navy">{row.slot.group}</span> · {row.slot.card}
                      {row.slot.real ? (
                        <span className="ml-2">
                          <Badge tone="amber">Use a real photo</Badge>
                        </span>
                      ) : null}
                    </p>
                  ) : (
                    <p className="text-sm text-danger">No match. Rename it to one of the file names in the list below (any extension).</p>
                  )}
                  {row.status === 'done' && row.places.length ? <p className="mt-1 text-xs text-success">Placed on: {row.places.join(' · ')}</p> : null}
                  {row.message ? <p className="mt-1 text-xs text-danger">{row.message}</p> : null}
                </div>
                <StatusIcon status={row.status} />
                {!running && row.status !== 'done' ? (
                  <button type="button" className="rounded p-1 text-slate hover:bg-ice" aria-label={`Remove ${row.file.name}`} onClick={() => setQueue((q) => q.filter((r) => r.id !== row.id))}>
                    <X size={16} />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <Card
        title={slots ? `Image list (${have} of ${slots.length} have an image)` : 'Image list'}
        actions={
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} />
            Show only cards without an image
          </label>
        }
        padded={false}
      >
        {loading && !slots ? <Spinner /> : error ? <ErrorNote error={error} onRetry={reload} /> : null}
        {groups.map(([group, list]) => (
          <section key={group} className="border-b border-line last:border-b-0">
            <h3 className="bg-[#f8fafc] px-4 py-2 text-sm font-extrabold sm:px-5">{group}</h3>
            <ul className="divide-y divide-line">
              {list.map((s) => (
                <li key={s.key} className="flex items-center gap-3 px-4 py-2.5 sm:px-5">
                  {s.current ? (
                    <img src={s.current.url} alt="" className="h-11 w-16 flex-none rounded border border-line object-cover" loading="lazy" />
                  ) : (
                    <span className="flex h-11 w-16 flex-none items-center justify-center rounded border border-dashed border-[#b9cbe0] text-[0.7rem] text-slate">none</span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{s.card}</p>
                    <p className="truncate text-xs text-slate">
                      <code className="font-mono text-navy">{s.file}</code> · {s.size}
                    </p>
                  </div>
                  {s.real ? <Badge tone="amber">Real photo</Badge> : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Card>
    </div>
  );
}
