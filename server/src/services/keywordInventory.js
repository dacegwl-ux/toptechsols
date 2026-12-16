// Admin-only keyword inventory. No private editorial fields are exposed to SSR.
import { query } from '../db.js';
import { pagePath } from '../../../shared/routes.js';
import { canonicalServiceLink } from '../../../shared/serviceArchitecture.js';

export async function readKeywordInventory(conn=null,{lock=false}={}) {
  // The lock option is used only inside the one-time upgrade transaction.
  const suffix=lock?' FOR UPDATE':'';
  const services=await query('SELECT id,slug,title,focus_keyword,status,noindex FROM services'+suffix,[],conn);
  const pages=await query('SELECT id,slug,title,focus_keyword,published_revision_id,published_at,noindex FROM pages'+suffix,[],conn);
  const projects=await query('SELECT id,slug,name,focus_keyword,status,noindex FROM projects'+suffix,[],conn);
  const now=Date.now();
  return [
    ...services.map(x=>{const path=`/services/${x.slug}`;return {type:'service',id:Number(x.id),title:x.title,path,focusKeyword:x.focus_keyword,status:canonicalServiceLink(path)!==path?'legacy redirect':x.status,noindex:Boolean(x.noindex)};}),
    ...pages.map(x=>{
      const path=pagePath(x.slug), legacy=canonicalServiceLink(path)!==path;
      return {type:'page',id:Number(x.id),title:x.title,path,focusKeyword:x.focus_keyword,status:legacy?'legacy redirect':x.published_revision_id?(x.published_at&&new Date(x.published_at).getTime()>now?'scheduled':'published'):'draft',noindex:Boolean(x.noindex)};
    }),
    ...projects.map(x=>({type:'project',id:Number(x.id),title:x.name,path:`/portfolio/${x.slug}`,focusKeyword:x.focus_keyword,status:x.status,noindex:Boolean(x.noindex)})),
  ];
}

export async function readEditedKeywordKeys(conn=null) {
  // Respect recorded clears/changes through either Phase 3 editor. Audit
  // retention may remove older evidence; unrecorded empty values are unset.
  const rows=await query(`SELECT DISTINCT resource_type,resource_id FROM audit_events
    WHERE resource_type IN ('page','service') AND resource_id IS NOT NULL
    AND (action='keyword.update' OR (action='service.update' AND JSON_CONTAINS_PATH(detail_json,'one','$.focusKeyword')=1))`,[],conn);
  return new Set(rows.map(r=>`${r.resource_type}:${r.resource_id}`));
}
