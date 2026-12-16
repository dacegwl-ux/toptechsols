import { useState } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, EmptyState, ErrorNote, Modal, Spinner, useFeedback, useLoad } from '../ui.jsx';
import { FieldEditor, defaultFor } from './FieldEditor.jsx';
import { rememberMedia } from './MediaPicker.jsx';

export const STATUS_FIELD = {
  key: 'status',
  label: 'Status',
  type: 'select',
  options: [
    { value: 'published', label: 'Published — visible on the website' },
    { value: 'draft', label: 'Draft — hidden from the website' },
  ],
  default: 'draft',
};

export function StatusBadge({ status }) {
  return status === 'published' ? <Badge tone="green">Published</Badge> : <Badge>Draft</Badge>;
}

// Generic list + add/edit/delete/reorder screen for the simple ordered collections.
export function CollectionManager({ title, endpoint, itemName, fields, columns, reorderable = true, prepare, groupBy, groupLabels, permission = 'content:write', emptyText, editorExtra }) {
  const auth = useAuth();
  const feedback = useFeedback();
  const canWrite = auth.can(permission);
  const { loading, data, error, reload, setData } = useLoad(async () => {
    const items = await api.get(endpoint);
    items.forEach((i) => rememberMedia(i.logo ?? i.photo));
    return items;
  }, [endpoint]);
  const [editing, setEditing] = useState(null); // { id|null, value }
  const [generated, setGenerated] = useState(false);
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  const resolvedFields = typeof fields === 'function' ? fields(data || [],editing?.id) : fields;
  const blank = () => Object.fromEntries(resolvedFields.map((f) => [f.key, defaultFor(f)]));
  const open = (item) => {
    setGenerated(false);
    setFormError(null);
    setEditing(item ? { id: item.id, value: Object.fromEntries(resolvedFields.map((f) => [f.key, item[f.key] ?? defaultFor(f)])) } : { id: null, value: blank() });
  };

  async function save(e) {
    e.preventDefault();
    if (generated && editing.value.status === 'published' && !await feedback.confirm({title:"Publish reviewed content?",message:"Saving a published service updates the live site immediately. Confirm you have reviewed every generated field and image description.",confirmLabel:"Publish reviewed changes"})) return;
    setBusy(true);
    setFormError(null);
    try {
      const payload = prepare ? prepare(editing.value) : editing.value;
      if (editing.id) await api.put(`${endpoint}/${editing.id}`, payload);
      else await api.post(endpoint, payload);
      feedback.success(`${itemName} saved. The website has been updated.`);
      setEditing(null);
      reload();
    } catch (err) {
      setFormError(err);
    } finally {
      setBusy(false);
    }
  }

  async function remove(item) {
    const okay = await feedback.confirm({
      title: `Delete this ${itemName.toLowerCase()}?`,
      message: 'It is removed from the website immediately. This cannot be undone.',
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!okay) return;
    try {
      await api.del(`${endpoint}/${item.id}`);
      feedback.success(`${itemName} deleted.`);
      reload();
    } catch (err) {
      feedback.error(err);
    }
  }

  async function move(list, index, delta) {
    const next = [...list];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    const others = data.filter((d) => !list.includes(d));
    setData([...others, ...next]);
    try {
      await api.post(`${endpoint}/reorder`, { ids: next.map((i) => i.id) });
      reload();
    } catch (err) {
      feedback.error(err);
      reload();
    }
  }

  const groups =
    groupBy && data ? [...new Set(data.map((d) => d[groupBy]))].map((g) => ({ key: g, items: data.filter((d) => d[groupBy] === g) })) : data ? [{ key: null, items: data }] : [];

  return (
    <Card
      title={title}
      padded={false}
      actions={
        canWrite ? (
          <Button size="sm" variant="primary" icon={Plus} onClick={() => open(null)}>
            Add {itemName.toLowerCase()}
          </Button>
        ) : null
      }
    >
      {error ? (
        <div className="p-4">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : null}
      {loading && !data ? <Spinner /> : null}
      {data && !data.length ? (
        <div className="p-4">
          <EmptyState title={emptyText ?? `No ${itemName.toLowerCase()}s yet.`} />
        </div>
      ) : null}
      {groups.map((group) => (
        <div key={group.key ?? 'all'}>
          {group.key ? (
            <h3 className="border-t border-line bg-mist px-4 py-2 text-xs font-bold uppercase tracking-wide text-slate first:border-t-0">
              {groupLabels?.[group.key] ?? group.key}
            </h3>
          ) : null}
          <ul className="divide-y divide-line">
            {group.items.map((item, i) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5">
                <div className="min-w-0 flex-1">{columns(item)}</div>
                {canWrite ? (
                  <div className="flex items-center gap-0.5">
                    {reorderable ? (
                      <>
                        <Button size="icon" variant="ghost" aria-label="Move up" disabled={i === 0} onClick={() => move(group.items, i, -1)}>
                          <ArrowUp size={15} aria-hidden="true" />
                        </Button>
                        <Button size="icon" variant="ghost" aria-label="Move down" disabled={i === group.items.length - 1} onClick={() => move(group.items, i, 1)}>
                          <ArrowDown size={15} aria-hidden="true" />
                        </Button>
                      </>
                    ) : null}
                    <Button size="icon" variant="ghost" aria-label={`Edit ${itemName.toLowerCase()}`} onClick={() => open(item)}>
                      <Pencil size={15} aria-hidden="true" />
                    </Button>
                    <Button size="icon" variant="ghost" aria-label={`Delete ${itemName.toLowerCase()}`} onClick={() => remove(item)}>
                      <Trash2 size={15} className="text-danger" aria-hidden="true" />
                    </Button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
      {editing ? (
        <Modal title={`${editing.id ? 'Edit' : 'Add'} ${itemName.toLowerCase()}`} onClose={() => setEditing(null)}>
          <form onSubmit={save} noValidate>
            <ErrorNote error={formError && !Object.keys(formError.fields ?? {}).length ? formError : null} />
            {formError && Object.keys(formError.fields ?? {}).length ? (
              <p role="alert" className="mb-3 text-sm font-semibold text-danger">
                Please check the highlighted fields.
              </p>
            ) : null}
            {editorExtra?.({value:editing.value,items:data||[],id:editing.id,onApply:(value)=>{setGenerated(true);setEditing(e=>({...e,value}));}})}
            <FieldEditor fields={resolvedFields} value={editing.value} errors={formError?.fields} onChange={(value) => setEditing((e) => ({ ...e, value }))} />
            <div className="mt-5 flex justify-end gap-2">
              <Button onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" variant="primary" busy={busy}>
                Save
              </Button>
            </div>
          </form>
        </Modal>
      ) : null}
    </Card>
  );
}
