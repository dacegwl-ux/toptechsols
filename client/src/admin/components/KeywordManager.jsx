import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Button, Card, ErrorNote, Spinner, useLoad, useFeedback, inputClass } from '../ui.jsx';
import { normalizeKeyword } from '../../../../shared/contentDrafts.js';

const recordKey = e => `${e.type}-${e.id}`;
const stateLabels = {aligned:'Aligned',preserved:'Different — retained',blank:'Unassigned',cleared:'Previously cleared',missing:'Missing URL'};

export function KeywordManager() {
  const auth = useAuth(), feedback = useFeedback();
  const {data,error,loading,reload} = useLoad(()=>api.get('/draft-tools/keywords'));
  const [filter,setFilter] = useState(''), [scope,setScope] = useState('all'), [edits,setEdits] = useState({}), [busy,setBusy] = useState(null);
  const canWrite = auth.can('content:write');
  async function save(e) {
    const key = recordKey(e);
    setBusy(key);
    try {
      await api.put(`/draft-tools/keywords/${e.type}/${e.id}`,{focusKeyword:edits[key],expected:e.focusKeyword});
      setEdits(old=>{const next={...old};delete next[key];return next;});
      reload();
      feedback.success('Keyword saved. Public content unchanged.');
    } catch(err) {feedback.error(err);} finally {setBusy(null);}
  }
  const targets=data?.targets??[];
  const targetByKey=new Map(targets.filter(t=>t.id!=null).map(t=>[recordKey(t),t]));
  const missing=targets.filter(t=>t.state==='missing');
  const search=filter.trim().toLowerCase();
  return <Card title="Keyword manager">
    <p className="mb-3 text-sm text-slate">Internal planning for services, CMS pages and portfolio projects. The approved US/Europe map is a reference, not a ranking prediction. Your existing assignments are retained. Changes here never publish a page or change its URL.</p>
    <ErrorNote error={error} onRetry={reload}/>{loading&&!data&&<Spinner/>}
    {data&&<>
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          ['Mapped targets',targets.length],
          ['Aligned',targets.filter(t=>t.state==='aligned').length],
          ['Review',targets.filter(t=>!['aligned','missing'].includes(t.state)).length],
          ['Missing',missing.length],
        ].map(([label,count])=><div key={label} className="rounded-lg border border-line p-3"><p className="text-xs text-slate">{label}</p><p className="text-xl font-bold">{count}</p></div>)}
      </div>
      {missing.length>0&&<details className="mb-3 rounded-lg border border-line p-3 text-sm"><summary className="cursor-pointer font-semibold">Missing or renamed mapped URLs ({missing.length})</summary><p className="my-2 text-slate">Review these in the CMS; the upgrade does not recreate missing pages.</p>{missing.map(t=><p key={t.path} className="break-all py-1">{t.path} — {t.keyword}</p>)}</details>}
      <div className="mb-3 space-y-2">{data.conflicts.length?data.conflicts.map(c=><div key={c.keyword} className="rounded-lg border border-line bg-mist p-3 text-sm"><strong>Duplicate target: {c.keyword}</strong>{c.entries.map(e=><p key={recordKey(e)} className="break-all">{e.path} ({e.status}{e.noindex?', noindex':''})</p>)}</div>):<p className="text-sm">No duplicate assigned focus keywords.</p>}</div>
      <div className="grid gap-2 sm:grid-cols-2">
        <input className={inputClass} aria-label="Search keyword records" placeholder="Search title, URL or keyword" value={filter} onChange={e=>setFilter(e.target.value)}/>
        <select className={inputClass} aria-label="Filter keyword records" value={scope} onChange={e=>setScope(e.target.value)}><option value="all">All records</option><option value="mapped">Approved map</option><option value="review">Mapped targets needing review</option><option value="unmapped">Other CMS records</option></select>
      </div>
      <div className="mt-3 divide-y divide-line">{data.entries.filter(e=>{
        const t=targetByKey.get(recordKey(e));
        return `${e.title} ${e.path} ${e.focusKeyword} ${t?.keyword??''}`.toLowerCase().includes(search)&&(
          scope==='all'||(scope==='mapped'&&t)||(scope==='review'&&t&&t.state!=='aligned')||(scope==='unmapped'&&!t));
      }).map(e=>{
        const key=recordKey(e),t=targetByKey.get(key),v=edits[key]??e.focusKeyword,k=normalizeKeyword(v);
        const conflict=k&&data.entries.some(other=>recordKey(other)!==key&&normalizeKeyword(edits[recordKey(other)]??other.focusKeyword)===k);
        return <div key={key} className="py-3">
          <p className="font-semibold">{e.title} <span className="text-xs text-slate">({e.status}{e.noindex?', noindex':''})</span></p><p className="break-all text-xs text-slate">{e.path}</p>
          {t&&<div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><Badge tone={t.state==='aligned'?'green':'neutral'}>{stateLabels[t.state]}</Badge><span>Approved target: {t.keyword}</span>{canWrite&&v!==t.keyword&&<Button size="sm" disabled={busy!==null} onClick={()=>setEdits(old=>({...old,[key]:t.keyword}))}>Use suggestion</Button>}</div>}
          <div className="mt-2 flex gap-2"><input className={inputClass} aria-label={`Focus keyword for ${e.title}`} maxLength={200} value={v} disabled={!canWrite||busy===key} onChange={event=>setEdits(old=>({...old,[key]:event.target.value}))}/>{canWrite&&<Button disabled={v===e.focusKeyword||busy!==null} busy={busy===key} onClick={()=>save(e)}>Save</Button>}</div>
          {conflict&&<p className="mt-1 text-sm text-danger">Another record targets this keyword. Review its publication and canonical status before changing either record.</p>}
        </div>;
      })}</div>
    </>}
  </Card>;
}
