// Read-only staging/production smoke test. User-agent simulation is not proof
// of access from authentic crawler IPs; review CDN/WAF and origin logs too.
import assert from 'node:assert/strict';
import {searchAgents,trainingAgents} from '../shared/technicalSeo.js';
const arg=process.argv[2];if(!arg)throw new Error('Usage: node scripts/verify-phase4.mjs https://your-domain');
const base=new URL(arg).origin;
const get=(path,agent='TopTechSolutions-SEO-Check')=>fetch(new URL(path,base),{redirect:'manual',headers:{'User-Agent':agent},signal:AbortSignal.timeout(15000)});
const ok=async(path,agent)=>{const r=await get(path,agent);assert.equal(r.status,200,`${agent||'default'} ${path}: HTTP ${r.status}`);return r.text();};
const jsonLd=body=>[...body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>JSON.parse(m[1]));
const robotGroups=text=>{const groups=[];let group=null;for(const raw of text.split(/\r?\n/)){const line=raw.replace(/#.*$/,'').trim();if(!line)continue;const [key,...rest]=line.split(':');const value=rest.join(':').trim();if(key.toLowerCase()==='user-agent'){if(!group||group.rules.length){group={agents:[],rules:[]};groups.push(group);}group.agents.push(value.toLowerCase());}else if(group&&/^(allow|disallow)$/i.test(key))group.rules.push({type:key.toLowerCase(),value});}return groups;};
const checkRobots=(text,agent)=>{const groups=robotGroups(text);const named=groups.filter(g=>g.agents.includes(agent.toLowerCase()));const selected=named.length?named:groups.filter(g=>g.agents.includes('*'));assert.ok(selected.length,`${agent} missing robots group`);const rules=selected.flatMap(g=>g.rules);assert.ok(!rules.some(r=>r.type==='disallow'&&r.value==='/'),`${agent} blocked globally`);for(const p of ['/admin','/api/'])assert.ok(rules.some(r=>r.type==='disallow'&&r.value===p),`${agent} missing ${p} rule`);};
const robots=await ok('/robots.txt');const api=await get('/api/public/site');assert.equal(api.status,200);const site=(await api.json()).data;
assert.equal(new URL(site.seo.baseUrl).origin,base,'Canonical domain mismatch: verify on the intended domain');
assert.notEqual(site.seo.robotsPolicy,'noindex','Global noindex is enabled');
const sitemap=await ok('/sitemap.xml');
const published=site.services||[];assert.ok(published.length,'No published services');
const sample=`/services/${published[0].slug}`;
for(const agent of searchAgents){const agentRobots=await ok('/robots.txt',agent);checkRobots(agentRobots,agent);for(const path of ['/',sample]){const body=await ok(path,agent);assert.match(body,/<h1\b/i,`${agent} ${path}: missing SSR heading or possible challenge`);assert.ok(!/cf-chl-|captcha challenge|verify you are human/i.test(body),`${agent}: potential WAF challenge`);}console.log(`PASS ${agent}: public HTTP/robots/SSR probe`);}
for(const agent of trainingAgents){const groups=robotGroups(robots);const group=groups.find(g=>g.agents.includes(agent.toLowerCase()));assert.ok(group,`Missing independent training policy for ${agent}`);console.log(`${agent}: ${group.rules.some(r=>r.type==='disallow'&&r.value==='/')?'blocked':'allowed'}`);}
for(const s of published){const path=`/services/${s.slug}`;const body=await ok(path);const records=jsonLd(body);const noindex=/<meta[^>]*name="robots"[^>]*content="noindex/i.test(body);if(noindex){assert.ok(!sitemap.includes(`${base}${path}</loc>`));continue;}const service=records.find(j=>j['@type']==='Service');assert.ok(service,`${path}: Service schema`);assert.equal(service.url,base+path);assert.ok(sitemap.includes(`${base}${path}</loc>`),`${path}: absent from sitemap`);if(s.image?.url)assert.ok(body.includes(`content="${new URL(s.image.url,base).href}"`),`${path}: service image absent in head`);if(!s.showPrice)assert.equal(service.offers,undefined);assert.ok(records.some(j=>j['@type']==='BreadcrumbList'));assert.match(body,/<h1\b/i);console.log(`PASS ${path}: canonical, sitemap and schema`);}
const missing=await get('/__phase4_missing_route__');assert.equal(missing.status,404);assert.match(missing.headers.get('x-robots-tag')||'',/noindex/i);
if(process.env.INDEXNOW_KEY){const key=process.env.INDEXNOW_KEY;assert.match(key,/^[A-Za-z0-9-]{8,128}$/);assert.equal((await ok(`/${key}.txt`)).trim(),key);console.log('PASS IndexNow ownership file');}
console.log('Read-only checks complete. Actual crawler IP access, IndexNow delivery, and field Core Web Vitals need external verification.');
