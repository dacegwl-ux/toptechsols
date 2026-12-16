import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { api } from '../api.js';
import { Button, Field, Toggle, inputClass } from '../ui.jsx';
import { MediaPicker, cachedMedia, rememberMedia } from './MediaPicker.jsx';
import { RichTextEditor } from './RichTextEditor.jsx';
import { Icon, ICON_KEYS } from '../../public/ui/Icon.jsx';

function ImageControl({ media, onPick, onClear, help }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {media ? (
          <img src={media.thumbUrl} alt={media.alt || ''} className="h-20 w-20 rounded-lg border border-line object-cover" />
        ) : (
          <span className="grid h-20 w-20 place-items-center rounded-lg border border-dashed border-[#b9cbe0] bg-mist text-slate">
            <ImagePlus size={22} aria-hidden="true" />
          </span>
        )}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setOpen(true)}>
            {media ? 'Change image' : 'Choose image'}
          </Button>
          {media ? (
            <Button size="sm" variant="ghost" onClick={onClear}>
              Remove
            </Button>
          ) : null}
        </div>
      </div>
      {help ? <p className="mt-1 text-xs text-slate">{help}</p> : null}
      {open ? (
        <MediaPicker
          onClose={() => setOpen(false)}
          onPick={(m) => {
            onPick(m);
            setOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}

// Image stored as a bare media id (settings, projects, tools).
function MediaIdControl({ value, onChange, help }) {
  const [media, setMedia] = useState(() => (value ? cachedMedia(value) : null));
  useEffect(() => {
    if (!value) return setMedia(null);
    const hit = cachedMedia(value);
    if (hit) return setMedia(hit);
    let cancelled = false;
    api
      .get(`/media/${value}`)
      .then((m) => {
        rememberMedia(m);
        if (!cancelled) setMedia(m);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [value]);
  return <ImageControl media={media} help={help} onPick={(m) => onChange(m.id)} onClear={() => onChange(null)} />;
}

function ListControl({ field, value, onChange, errors }) {
  const items = Array.isArray(value) ? value : [];
  const max = field.max ?? 12;
  const blank = () => Object.fromEntries(field.fields.map((f) => [f.key, defaultFor(f)]));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <fieldset key={i} className="rounded-lg border border-line bg-mist/60 p-3">
          <legend className="flex w-full items-center justify-between gap-2 px-1 text-sm font-bold">
            <span className="truncate">{item.title || item.text || item.heading || item.label || `${field.itemLabel ?? 'Item'} ${i + 1}`}</span>
          </legend>
          <div className="mb-2 flex justify-end gap-1">
            <Button size="sm" variant="ghost" aria-label={`Move ${field.itemLabel ?? 'item'} ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp size={15} aria-hidden="true" />
            </Button>
            <Button size="sm" variant="ghost" aria-label={`Move ${field.itemLabel ?? 'item'} ${i + 1} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown size={15} aria-hidden="true" />
            </Button>
            <Button size="sm" variant="ghost" aria-label={`Remove ${field.itemLabel ?? 'item'} ${i + 1}`} onClick={() => onChange(items.filter((_, j) => j !== i))}>
              <Trash2 size={15} className="text-danger" aria-hidden="true" />
            </Button>
          </div>
          <FieldEditor fields={field.fields} value={item} errors={errors?.[i]} onChange={(v) => onChange(items.map((it, j) => (j === i ? v : it)))} />
        </fieldset>
      ))}
      <Button size="sm" icon={Plus} disabled={items.length >= max} onClick={() => onChange([...items, blank()])}>
        Add {String(field.itemLabel ?? 'item').toLowerCase()}
      </Button>
    </div>
  );
}

export function defaultFor(field) {
  switch (field.type) {
    case 'toggle':
      return field.default ?? false;
    case 'select':
      return field.default ?? field.options[0]?.value ?? '';
    case 'icon':
      return field.default ?? ICON_KEYS[0];
    case 'image':
      return { mediaId: null, alt: '' };
    case 'mediaId':
      return null;
    case 'number':
    case 'range':
      return field.default ?? 0;
    case 'list':
    case 'stringlist':
    case 'tags':
      return [];
    case 'group':
      return Object.fromEntries(field.fields.map((f) => [f.key, defaultFor(f)]));
    default:
      return field.default ?? '';
  }
}

function Control({ field, value, onChange, error }) {
  const common = { label: field.label, help: field.help, error: typeof error === 'string' ? error : undefined, required: field.required };
  switch (field.type) {
    case 'textarea':
      return (
        <Field {...common}>
          {(p) => <textarea {...p} rows={field.rows ?? 3} maxLength={field.max} className={inputClass} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}
        </Field>
      );
    case 'richtext':
      return <Field {...common}>{(p) => <RichTextEditor id={p.id} label={field.label} value={value ?? ''} onChange={onChange} />}</Field>;
    case 'toggle':
      return (
        <div>
          <Toggle checked={value} onChange={onChange} label={field.label} />
          {field.help ? <p className="text-xs text-slate">{field.help}</p> : null}
          {common.error ? <p className="text-xs font-semibold text-danger">{common.error}</p> : null}
        </div>
      );
    case 'select':
      return (
        <Field {...common}>
          {(p) => (
            <select {...p} className={inputClass} value={value ?? ''} onChange={(e) => onChange(field.numeric ? Number(e.target.value) : e.target.value)}>
              {field.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
        </Field>
      );
    case 'icon':
      return (
        <Field {...common}>
          {(p) => (
            <div className="flex items-center gap-2">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-lg border border-line bg-ice text-blue-strong">
                <Icon name={value} size={20} />
              </span>
              <select {...p} className={inputClass} value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
                {ICON_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          )}
        </Field>
      );
    case 'image':
      return (
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">{field.label}</legend>
          <ImageControl
            media={value?.media ?? null}
            help={field.help}
            onPick={(m) => onChange({ mediaId: m.id, alt: value?.alt || m.alt || '', media: m })}
            onClear={() => onChange({ mediaId: null, alt: '', media: null })}
          />
          {value?.mediaId ? (
            <Field label="Alt text" help="Describe the image for people who cannot see it. Leave empty only if the image is purely decorative." className="mt-2">
              {(p) => <input {...p} type="text" maxLength={300} className={inputClass} value={value.alt ?? ''} onChange={(e) => onChange({ ...value, alt: e.target.value })} />}
            </Field>
          ) : null}
        </fieldset>
      );
    case 'mediaId':
      return (
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">{field.label}</legend>
          <MediaIdControl value={value} onChange={onChange} help={field.help} />
          {common.error ? <p className="text-xs font-semibold text-danger">{common.error}</p> : null}
        </fieldset>
      );
    case 'group':
      return (
        <fieldset className="rounded-lg border border-line p-3">
          <legend className="px-1 text-sm font-bold">{field.label}</legend>
          <FieldEditor fields={field.fields} value={value ?? {}} onChange={onChange} errors={typeof error === 'object' ? error : undefined} />
        </fieldset>
      );
    case 'list':
      return (
        <fieldset>
          <legend className="mb-2 text-sm font-bold">{field.label}</legend>
          <ListControl field={field} value={value} onChange={onChange} errors={typeof error === 'object' ? error : undefined} />
        </fieldset>
      );
    case 'stringlist':
      return (
        <Field {...common} help={field.help ?? 'One per line.'}>
          {(p) => (
            <textarea
              {...p}
              rows={Math.max(3, (value ?? []).length + 1)}
              className={inputClass}
              value={(value ?? []).join('\n')}
              onChange={(e) => onChange(e.target.value.split('\n'))}
              onBlur={(e) =>
                onChange(
                  e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                )
              }
            />
          )}
        </Field>
      );
    case 'tags':
      return (
        <Field {...common} help={field.help ?? 'Separate with commas.'}>
          {(p) => <TagsInput {...p} value={value ?? []} onChange={onChange} />}
        </Field>
      );
    case 'number':
      return (
        <Field {...common}>
          {(p) => (
            <input
              {...p}
              type="number"
              min={field.min}
              max={field.max}
              step={field.step ?? 1}
              className={inputClass}
              value={value ?? 0}
              onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
            />
          )}
        </Field>
      );
    case 'range':
      return (
        <Field {...common}>
          {(p) => (
            <div className="flex items-center gap-3">
              <input
                {...p}
                type="range"
                min={field.min}
                max={field.max}
                step={field.step ?? 1}
                className="h-10 flex-1 accent-[var(--color-blue-strong)]"
                value={value ?? field.default ?? field.min}
                onChange={(e) => onChange(Number(e.target.value))}
              />
              <span className="w-16 flex-none rounded-lg border border-line bg-mist px-2 py-1.5 text-center text-sm font-semibold tabular-nums">
                {value ?? field.default}
                {field.unit ?? ''}
              </span>
            </div>
          )}
        </Field>
      );
    case 'color':
      return (
        <Field {...common}>
          {(p) => (
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label={`${field.label} colour picker`}
                className="h-10 w-12 flex-none cursor-pointer rounded border border-line bg-white p-1"
                value={/^#[0-9a-f]{6}$/i.test(value ?? '') ? value : '#000000'}
                onChange={(e) => onChange(e.target.value.toUpperCase())}
              />
              <input {...p} type="text" maxLength={7} className={inputClass} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
            </div>
          )}
        </Field>
      );
    default: {
      const type = field.type === 'email' ? 'email' : 'text';
      return (
        <Field {...common}>
          {(p) => (
            <input
              {...p}
              type={type}
              maxLength={field.max}
              placeholder={field.placeholder ?? (field.type === 'url' ? '/page, /#section or https://…' : undefined)}
              className={inputClass}
              value={value ?? ''}
              onChange={(e) => onChange(e.target.value)}
            />
          )}
        </Field>
      );
    }
  }
}

function TagsInput({ value, onChange, ...rest }) {
  const [text, setText] = useState(value.join(', '));
  useEffect(() => {
    setText((t) =>
      t
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .join('|') === value.join('|')
        ? t
        : value.join(', '),
    );
  }, [value]);
  return (
    <input
      {...rest}
      type="text"
      className={inputClass}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(
          e.target.value
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}

// Renders a form from field descriptors (the same descriptors the API validates against).
export function FieldEditor({ fields, value, onChange, errors }) {
  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <Control key={field.key} field={field} value={value?.[field.key]} error={errors?.[field.key]} onChange={(v) => onChange({ ...value, [field.key]: v })} />
      ))}
    </div>
  );
}
