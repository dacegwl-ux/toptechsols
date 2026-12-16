import { createHash } from 'node:crypto';
import { createAdminConnection, query, queryOne } from '../db.js';
import { getAllSettings } from './settings.js';
import { getSite, listSitemapEntries, resolveRouteData } from './content.js';
import { buildHead } from '../../../shared/seo.js';
import { changedPaths, indexNowKey } from '../../../shared/technicalSeo.js';
import { logger } from '../lib/logger.js';
const hash = value => createHash('sha256').update(value).digest('hex');
export const configuredIndexNowKey = () => indexNowKey(process.env.INDEXNOW_KEY);
// Poll published public data rather than drafts. This also catches scheduled
// articles becoming live, removals and other workers' writes. Persist only
// successful notifications; failed batches are retried on the next poll.
export async function notifyIndexNow() {
  const key=configuredIndexNowKey();
  if(!key)return;
  const settings=await getAllSettings();
  if(!settings.seo.indexNowEnabled || settings.seo.robotsPolicy==='noindex' || settings.maintenance.enabled)return;
  const base=new URL(settings.seo.baseUrl);
  if(base.protocol!=='https:' || base.pathname!=='/' || base.search || base.hash || base.username || base.password || base.port || !base.hostname.includes('.') || base.hostname.endsWith('.local'))return;
  const host=base.host;
  // Named database lock prevents overlapping workers on the same host.
  const conn=await createAdminConnection();
  const lock=`tts-indexnow-${hash(host).slice(0,40)}`;
  let locked=false;
  try {
    locked=Number((await queryOne('SELECT GET_LOCK(?,0) AS acquired',[lock],conn))?.acquired)===1;
    if(!locked)return;
    const site=await getSite();
    const entries=await listSitemapEntries();
    const previous=new Map((await query('SELECT path,fingerprint FROM indexnow_state WHERE host=?',[host],conn)).map(r=>[r.path,r.fingerprint]));
    const current=new Map();
    for(const e of entries){
      const route=await resolveRouteData(e.path,site);
      const head=buildHead({site,route,path:e.path});
      if(route.kind==='notfound'||head.robots.startsWith('noindex')||head.canonical!==new URL(e.path,base).href)continue;
      // Track published content and visible contextual links; exclude volatile
      // data such as request timestamps. For dynamic CMS pages include collections.
      const collections=route.kind==='page'?{services:site.services,projects:site.projects,articles:site.articles,team:site.team,faqs:site.faqs,tools:site.tools}:undefined;
      current.set(e.path,hash(JSON.stringify({route,head,related:site.relatedContent?.[e.path],collections,brand:site.brand,navigation:site.navigation,layout:site.layout,contact:site.contact})));
    }
    const paths=changedPaths(previous,current);
    for(let i=0;i<paths.length;i+=100){
      const batch=paths.slice(i,i+100);
      const response=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host,key,keyLocation:new URL(`/${key}.txt`,base).href,urlList:batch.map(p=>new URL(p,base).href)}),signal:AbortSignal.timeout(15000),redirect:'error'});
      await response.body?.cancel();
      if(![200,202].includes(response.status)){logger.warn('indexnow_rejected',{status:response.status,count:batch.length});return;}
      // Record only accepted batches; a restart cannot lose pending changes.
      await conn.beginTransaction();
      try {
        for(const p of batch){
          if(current.has(p)) await query('INSERT INTO indexnow_state(host,path_hash,path,fingerprint) VALUES(?,?,?,?) ON DUPLICATE KEY UPDATE fingerprint=VALUES(fingerprint)',[host,hash(p),p,current.get(p)],conn);
          else await query('DELETE FROM indexnow_state WHERE host=? AND path_hash=?',[host,hash(p)],conn);
        }
        await conn.commit();
      } catch(err){await conn.rollback();throw err;}
      logger.info('indexnow_accepted',{status:response.status,count:batch.length});
    }
  } finally {
    if(locked)await query('SELECT RELEASE_LOCK(?)',[lock],conn).catch(()=>{});
    await conn.end();
  }
}
