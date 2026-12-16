import test from 'node:test';
import assert from 'node:assert/strict';
import { SERVICE_ALIASES, finalRedirect, publicDestination, sameOriginPath, planServiceRedirects, uniqueNavigation, serviceBreadcrumbs, buildRelatedContent, parseRelatedPaths, validRelatedPath } from '../shared/serviceArchitecture.js';
import { SOLUTIONS, solutionPath } from '../shared/solutionCatalog.js';
import { resolveRoute, apiPathForRoute } from '../shared/routes.js';
import { buildHead } from '../shared/seo.js';
import { isPublicLink } from '../shared/publicVisibility.js';
const pairs=Object.entries(SERVICE_ALIASES);
const row=(from,to,extra={})=>({id:1,from_path:from,to_url:to,status_code:301,active:1,...extra});
const map=(rows)=>new Map(rows.map(r=>[r.from_path,{to:r.to_url,status:r.status_code}]));
test('all nine aliases map to one final service route, preserving query/fragment',()=>{
 assert.equal(pairs.length,9);
 for(const [from,to] of pairs) {
   assert.equal(publicDestination(from+'?utm_source=guide#scope'),to+'?utm_source=guide#scope');
   assert.equal(publicDestination(from+'/'),to);
   assert.equal(resolveRoute(from).path,to);
   assert.equal(apiPathForRoute(resolveRoute(from)),`/api/public${to}`);
 }
 assert.equal(resolveRoute('/solutions').kind,'page');
 assert.equal(resolveRoute('/solutions/no-such-service').kind,'notfound');
});
test('every solution card points straight to its canonical service',()=>{
 assert.equal(SOLUTIONS.length,8);
 for(const s of SOLUTIONS) assert.equal(solutionPath(s),SERVICE_ALIASES[`/solutions/${s.slug}`]);
});
test('upgrade inserts only missing aliases, corrects the known old ecommerce redirect and is idempotent',()=>{
 const changes=planServiceRedirects([row('/services/e-commerce-solutions','/services/web-application-development')]);
 assert.equal(changes.length,9);
 assert.deepEqual(changes.find(x=>x.id),{from:'/services/e-commerce-solutions',to:'/services/ecommerce-development',id:1});
 assert.deepEqual(planServiceRedirects(pairs.map(([a,b])=>row(a,b))),[]);
});
test('administrator redirect conflicts or disabled redirects are not silently overwritten',()=>{
 assert.throws(()=>planServiceRedirects([row('/solutions/custom-software','/contact')]),/conflict/);
 assert.throws(()=>planServiceRedirects([row('/solutions/custom-software',SERVICE_ALIASES['/solutions/custom-software'],{active:0})]),/conflict/);
 assert.throws(()=>planServiceRedirects([row('/solutions/custom-software',SERVICE_ALIASES['/solutions/custom-software'],{status_code:302})]),/conflict/);
});
test('redirect preflight rejects conflicting destinations and existing cycles',()=>{
 assert.throws(()=>planServiceRedirects([row('/services/custom-software-development','/contact')]),/destination/);
 assert.throws(()=>planServiceRedirects([row('/old-a','/old-b'),row('/old-b','/old-a')]),/cycle/);
});
test('existing chains flatten directly, preserve temporary semantics and refuse loops',()=>{
 const r=map([row('/old','/middle?ref=1'),row('/middle','/services/custom-software-development')]);
 assert.deepEqual(finalRedirect('/old',r),{to:'/services/custom-software-development?ref=1',status:301});
 r.set('/middle',{to:'/services/custom-software-development',status:302});
 assert.equal(finalRedirect('/old',r).status,302);
 r.set('/middle',{to:'/old',status:301}); assert.equal(finalRedirect('/old',r),null);
 assert.equal(finalRedirect('/old',map([row('/old','#section')])),null);
});
test('same-origin absolute links are canonicalized, external destinations stay unchanged',()=>{
 const base='https://example.com';
 assert.equal(sameOriginPath(base+'/solutions/ecommerce',base),'/solutions/ecommerce');
 assert.equal(publicDestination(base+'/solutions/ecommerce',{},base),'/services/ecommerce-development');
 assert.equal(publicDestination('https://other.example/solutions/ecommerce',{},base),'https://other.example/solutions/ecommerce');
 assert.equal(publicDestination('/old',{ '/old':null }), '');
});
test('only published services remain visible through aliases, navbar keeps first configured destination',()=>{
 const site={publicPaths:['/services/custom-software-development','/services']};
 assert.equal(isPublicLink(site,'/solutions/custom-software'),true);
 assert.equal(isPublicLink(site,'/solutions/ecommerce'),false);
 assert.equal(isPublicLink(site,'/packages'),false);
 assert.deepEqual(uniqueNavigation([{url:'/services',id:1},{url:'/services',id:2}]),[{url:'/services',id:1}]);
});
test('marketing parent appears in the visible breadcrumb model and structured data',()=>{
 const parent={id:1,slug:'digital-marketing',title:'Digital Marketing'};
 const child={id:2,slug:'facebook-ads',title:'Facebook Ads',parentServiceId:1};
 const site={services:[parent,child],seo:{baseUrl:'https://example.com'},brand:{name:'TTS'}};
 assert.deepEqual(serviceBreadcrumbs(child,site).map(c=>c.name),['Services','Digital Marketing','Facebook Ads']);
 assert.deepEqual(serviceBreadcrumbs(child,{services:[child]}).map(c=>c.name),['Services','Facebook Ads']);
 const head=buildHead({site,route:{kind:'service',service:child},path:'/services/facebook-ads'});
 assert.equal(head.canonical,'https://example.com/services/facebook-ads');
 assert.deepEqual(head.jsonLd.find(s=>s['@type']==='BreadcrumbList').itemListElement.map(s=>s.name),['Home','Services','Digital Marketing','Facebook Ads']);
});
test('related links are reciprocal, include only published targets and preserve admin-selected order',()=>{
 const graph=buildRelatedContent([{id:1,slug:'digital-marketing',title:'Digital Marketing',related_paths:'/guide\n/draft-guide\n/portfolio/project\n/guide'},{id:2,slug:'facebook-ads',title:'Facebook Ads',parent_service_id:1}],{'/guide':{title:'Guide',kind:'Guide / article'},'/portfolio/project':{title:'Project',kind:'Portfolio project'}});
 assert.deepEqual(graph['/services/digital-marketing'].map(x=>x.path),['/guide','/portfolio/project','/services/facebook-ads']);
 assert.equal(graph['/guide'][0].path,'/services/digital-marketing');
 assert.equal(graph['/portfolio/project'][0].path,'/services/digital-marketing');
 assert.equal(graph['/services/facebook-ads'][0].path,'/services/digital-marketing');
 assert.equal(graph['/draft-guide'],undefined);
});
test('related path validation permits page and project paths only',()=>{
 assert.deepEqual(parseRelatedPaths('/guide\n/portfolio/project /guide'),['/guide','/portfolio/project']);
 for(const x of ['/guide','/portfolio/project']) assert.equal(validRelatedPath(x),true);
 for(const x of ['//evil.com','https://example.com','/admin','/api','/services/example','/guide?x=1']) assert.equal(validRelatedPath(x),false);
});
