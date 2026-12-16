// Read-only HTTP smoke test: run against a staging deployment after migrations.
import assert from 'node:assert/strict';
import { SERVICE_ALIASES, MARKETING_CHILDREN } from '../shared/serviceArchitecture.js';
const base=process.argv[2];
if(!base || !/^https?:\/\//.test(base)) throw new Error('Usage: node scripts/verify-phase1.mjs https://your-staging-domain');
const root=new URL(base).origin;
const get=path=>fetch(root+path,{redirect:'manual',signal:AbortSignal.timeout(30000)});
const sr=await get('/api/public/site');assert.equal(sr.status,200,'Site API');
const site=(await sr.json()).data;
const sitemap=await get('/sitemap.xml');assert.equal(sitemap.status,200);const xml=await sitemap.text();
const paths=new Set(site.publicPaths);
let count=0;
for(const [from,to] of Object.entries(SERVICE_ALIASES)) {
 for(const suffix of ['', '/', '?utm_source=phase1']) {
  const response=await get(from+suffix);assert.equal(response.status,301,from+suffix);
  const destination=new URL(response.headers.get('location'),root);
  assert.equal(destination.origin,root);assert.equal(destination.pathname,to);
  if(suffix.startsWith('?'))assert.equal(destination.search,suffix);
 }
 assert(!paths.has(from),`Alias in public paths: ${from}`);
 assert(!xml.includes(`${from}</loc>`),`Alias in sitemap: ${from}`);
 const final=await get(to);assert.equal(final.status,paths.has(to)?200:404,to);
 if(paths.has(to)) {
  const body=await final.text();assert.match(body,/<h1(?:\s|>)/i,`${to}: SSR heading missing`);
  const canonical=body.match(/<link[^>]*rel="canonical"[^>]*href="([^"]+)"/i)?.[1];
  assert(canonical,`${to}: canonical missing`);assert.equal(new URL(canonical).pathname,to);
 }
 console.log(`PASS ${from} -> ${to} (${paths.has(to)?'published':'unavailable; review in admin'})`);count++;
}
for(const item of Object.values(site.navigation).flat()) assert(!Object.hasOwn(SERVICE_ALIASES,item.url.split(/[?#]/)[0]),'Legacy menu destination');
for(const [from,items] of Object.entries(site.relatedContent||{})) {
 assert(paths.has(from),`Unpublished backlink source ${from}`);
 for(const item of items) { assert(paths.has(item.path),`Unpublished related target ${item.path}`);assert(site.relatedContent[item.path]?.some(x=>x.path===from),`Missing reciprocal link ${item.path} -> ${from}`); }
}
const parent=site.services.find(s=>s.slug==='digital-marketing');
if(parent)for(const slug of MARKETING_CHILDREN){const child=site.services.find(s=>s.slug===slug);if(child)assert.equal(child.parentServiceId,parent.id,`Review hierarchy ${slug}`);}
assert.equal((await get('/__phase1_unknown_route__')).status,404);
console.log(`PASS ${count} redirect groups, SSR canonical checks, sitemap, navigation, related content, hierarchy and 404. No writes made.`);
