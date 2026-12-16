import { query, queryOne } from '../db.js';
import { sanitizeRichText } from '../lib/sanitize.js';
import { SOLUTIONS } from '../../../shared/solutionCatalog.js';
import { SOLUTION_SERVICE_SLUGS, MARKETING_CHILDREN, STARTER_RELATED, planServiceRedirects } from '../../../shared/serviceArchitecture.js';

const newServices = [
  ...['ecommerce','seo-performance','digital-marketing'].map(key=>({...SOLUTIONS.find(s=>s.slug===key), legacy:key, slug:SOLUTION_SERVICE_SLUGS[key]})),
  {slug:'saas-development',title:'SaaS Development',icon:'code',summary:'Plan and develop a web-based software product around your users and business model.',items:['Application architecture','User accounts and permissions','Product workflows','Deployment planning']},
  {slug:'mvp-development',title:'MVP Development for Startups',icon:'rocket',summary:'Define a focused first version of your product to test requirements and gather feedback.',items:['Discovery and prioritisation','Core product workflows','Usability testing','Iteration planning']},
];
const escape = s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

// Called by the existing transaction-protected, recorded one-time upgrade runner.
// No existing service content, publication status, CMS page or revision is replaced.
export async function upgradeServiceArchitecture(conn) {
  const rows = await query('SELECT * FROM redirects FOR UPDATE', [], conn);
  const settings=await queryOne("SELECT value_json FROM settings WHERE setting_key='seo'",[],conn);
  const changes=planServiceRedirects(rows,settings ? JSON.parse(settings.value_json).baseUrl : undefined);
  let order = Number((await queryOne('SELECT COALESCE(MAX(sort_order),0) AS n FROM services',[],conn)).n);
  for (const s of newServices) {
    if (await queryOne('SELECT id FROM services WHERE slug=?',[s.slug],conn)) continue;
    const legacy = s.legacy ? await queryOne('SELECT p.*,r.content_json,r.title AS published_title FROM pages p LEFT JOIN content_revisions r ON r.id=p.published_revision_id WHERE p.slug=?',[`solution-${s.legacy}`],conn) : null;
    const live = !legacy || (legacy.published_revision_id && (!legacy.published_at || new Date(legacy.published_at)<=new Date()));
    const content = legacy ? JSON.parse(legacy.content_json || legacy.draft_json) : null;
    const sections = (content?.sections || []).filter(section=>section.visible!==false);
    const header = sections.find(section=>section.type==='page_header')?.data;
    const title = String(header?.heading || legacy?.published_title || legacy?.title || s.title).slice(0,150);
    const summary = String(header?.intro || legacy?.meta_description || s.summary).slice(0,400);
    const rich = sections.filter(section=>['rich_text','image_text'].includes(section.type)).map(section=>`<h2>${escape(section.data?.heading)}</h2>${section.data?.html || ''}`).join('');
    const details = sanitizeRichText(rich || `<p>${escape(summary)}</p><p>Potential scope, subject to consultation:</p><ul>${s.items.map(i=>`<li>${escape(i)}</li>`).join('')}</ul>`);
    await query('INSERT INTO services (title,slug,icon,summary,details_html,meta_title,meta_description,sort_order,status) VALUES (?,?,?,?,?,?,?,?,?)', [title,s.slug,s.icon==='target'?'globe':s.icon,summary,details,legacy?.meta_title || '',legacy?.meta_description || '',order+=10,live?'published':'draft'],conn);
  }
  // Only populate newly introduced relationship fields that have never been set.
  const parent = await queryOne('SELECT id FROM services WHERE slug=?',['digital-marketing'],conn);
  if (parent) for (const slug of MARKETING_CHILDREN) await query('UPDATE services SET parent_service_id=? WHERE slug=? AND parent_service_id IS NULL',[parent.id,slug],conn);
  for (const [slug,paths] of Object.entries(STARTER_RELATED)) await query('UPDATE services SET related_paths=? WHERE slug=? AND related_paths IS NULL',[paths.join('\n'),slug],conn);
  for(const change of changes) {
    if(change.id) await query('UPDATE redirects SET to_url=? WHERE id=?',[change.to,change.id],conn);
    else await query('INSERT INTO redirects (from_path,to_url,status_code,active) VALUES (?,?,301,1)',[change.from,change.to],conn);
  }
  // Historical solution pages and navigation rows remain untouched. Public reads
  // normalize legacy destinations; this preserves all drafts/revisions/labels.
}
