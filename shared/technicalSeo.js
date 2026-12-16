// Pure helpers shared by metadata, crawler endpoints and tests.
export const searchAgents=['Googlebot','Bingbot','OAI-SearchBot','ChatGPT-User','Claude-SearchBot','Claude-User','PerplexityBot','Perplexity-User'];
export const trainingAgents=['GPTBot','ClaudeBot'];
export const serviceAreas=['United States','Europe'];
export function robotsText(seo,maintenance=false){
  const group=(agents,block=false)=>[...agents.map(a=>`User-agent: ${a}`),...(block?['Disallow: /']:['Allow: /']),'Disallow: /admin','Disallow: /api','Disallow: /api/',''].join('\n');
  // noindex pages must remain crawlable for bots to discover the directive.
  if(maintenance)return 'User-agent: *\nDisallow: /\n';
  return [group(['*']),group(searchAgents),group(trainingAgents,seo.allowTrainingBots!==true),`Sitemap: ${String(seo.baseUrl).replace(/\/+$/,'')}/sitemap.xml`,''].join('\n');
}
export function canonicalMatches(value,path,base){
  if(!value)return true;
  try{return new URL(value,base).href===new URL(path,base).href;}catch{return false;}
}
export function latestDate(...dates){return dates.filter(Boolean).map(d=>new Date(d)).filter(d=>Number.isFinite(+d)).map(d=>d.toISOString()).sort().at(-1)||null;}
// Collection-driven pages can change without the page revision changing. Omit
// lastmod when no reliable aggregate timestamp exists; never use request time.
export function pageLastmod(row){
  const dynamic=new Set(['services','services_detail','solution_grid','projects','tools','team','faq','article_list','link_grid','contact_details','packages']);
  try{const sections=JSON.parse(row.content_json).sections||[];if(row.slug==='home'||sections.some(s=>s.visible!==false&&dynamic.has(s.type)))return null;}catch{return null;}
  return latestDate(row.published_at,row.seo_updated_at,row.revision_created_at);
}
export function indexNowKey(raw){return /^[A-Za-z0-9-]{8,128}$/.test(raw||'')?raw:'';}
export function changedPaths(previous,current){return [...new Set([...current.keys(),...previous.keys()])].filter(path=>previous.get(path)!==current.get(path));}
// Keep the JSON-LD breadcrumb model identical to the visible page model.
export function pageBreadcrumbs(page,site){
 const slug=page.slug; if(slug==='home')return [];
 const article=(site?.articles||[]).some(a=>a.slug===slug)||page.category||page.sections?.some(s=>s.id==='article'||(s.id==='cover'&&s.type==='image_text'));
 const hubs=['solutions','services','custom-solutions','industries','portfolio','packages','blog','guides','about','technology','process','challenges','free-website-audit','free-consultation','contact','privacy','terms'];
 const parent=!hubs.includes(slug)?(article?{name:'Guides & Blog',path:'/blog'}:/website-design|website-development|software-development/.test(slug)?{name:'Industries',path:'/industries'}:null):null;
 return [...(parent&&(!site?.publicPaths||site.publicPaths.includes(parent.path))?[parent]:[]),{name:page.title,path:`/${slug}`}];
}
