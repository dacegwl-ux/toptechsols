import test from 'node:test';
import assert from 'node:assert/strict';
import {KEYWORD_TARGETS,SERVICE_KEYWORDS,INDUSTRY_KEYWORDS,planKeywordMap,keywordEntryKey} from '../shared/keywordMap.js';
import {INDUSTRIES} from '../database/seeds/growth.js';
import {normalizeKeyword} from '../shared/contentDrafts.js';
import {SERVICE_ALIASES} from '../shared/serviceArchitecture.js';
import {serviceEditorial,editorialDefaults} from '../shared/serviceEditorial.js';
import {serviceCardFields} from '../shared/serviceCards.js';
import {buildHead,renderHeadToString} from '../shared/seo.js';
const entries=()=>KEYWORD_TARGETS.map((t,i)=>({id:i+1,type:t.type,path:t.path,focusKeyword:'',status:'draft',noindex:true}));
test('exact supplied 16 homepage/service targets, canonical and unique',()=>{
 assert.deepEqual(SERVICE_KEYWORDS,{
 'custom-software-development':'custom software development services','web-application-development':'web app development company','mobile-app-development':'mobile app development services','ecommerce-development':'custom ecommerce development','saas-development':'SaaS development company','mvp-development':'MVP development for startups','ai-automation':'AI automation services','cloud-devops':'DevOps consulting services','it-consulting-support':'IT consulting for small business','seo-services':'technical SEO services','digital-marketing':'digital marketing agency for small business','social-media-management':'social media management services','facebook-ads':'Facebook ads management services','instagram-ads':'Instagram ads agency','reels-production':'short form video production services'});
 assert.equal(KEYWORD_TARGETS.find(t=>t.path==='/').keyword,'custom software development company');
 assert.equal(KEYWORD_TARGETS.length,31);assert.equal(new Set(KEYWORD_TARGETS.map(t=>normalizeKeyword(t.keyword))).size,31);
 assert.ok(KEYWORD_TARGETS.every(t=>!Object.hasOwn(SERVICE_ALIASES,t.path)));
});
test('retain original industry catalogue keywords and two existing industry targets',()=>{
 for(const i of INDUSTRIES) assert.equal(INDUSTRY_KEYWORDS[i.slug],i.keywords[0]);
 assert.equal(Object.keys(INDUSTRY_KEYWORDS).length,15);
 assert.equal(INDUSTRY_KEYWORDS['fintech-software-development'],'fintech software development');
 assert.equal(INDUSTRY_KEYWORDS['manufacturing-website-development'],'manufacturing website development');
});
test('blank targets get assignments without modifying input or status',()=>{
 const rows=entries(),before=structuredClone(rows),p=planKeywordMap(rows);
 assert.equal(p.assignments.length,31);assert.deepEqual(rows,before);assert.equal(p.conflicts.length,0);
 assert.ok(p.assignments.every(a=>Object.keys(a).sort().join(',')==='id,keyword,path,type'));
 assert.ok(p.targets.every(t=>t.status==='draft'&&t.noindex));
});
test('preserve administrator edits, recorded clears, and exact whitespace',()=>{
 const rows=entries();rows[0].focusKeyword='My existing company keyword';rows[1].focusKeyword=' ';rows[2].focusKeyword='WEB APP DEVELOPMENT COMPANY';
 const p=planKeywordMap(rows,new Set([keywordEntryKey(rows[3])]));
 assert.deepEqual(p.targets.slice(0,4).map(t=>t.state),['preserved','preserved','aligned','cleared']);
 assert.equal(p.assignments.length,27);assert.ok(!p.assignments.some(a=>a.id<=4));
});
test('no recreation of missing/renamed pages or assignment to unrelated/legacy records',()=>{
 const rows=entries().slice(1);rows.push({type:'page',id:999,path:'/solutions/custom-software',focusKeyword:'',status:'legacy redirect'},{type:'project',id:1000,path:'/',focusKeyword:''});
 const p=planKeywordMap(rows);assert.equal(p.targets[0].state,'missing');assert.equal(p.assignments.length,30);assert.ok(!p.assignments.some(a=>a.id>=999));
});
test('reports cross-type conflicts, preserves all existing assignments and is idempotent after applying',()=>{
 const rows=entries();rows.push({type:'project',id:999,path:'/portfolio/example',focusKeyword:'CUSTOM software development SERVICES'});
 const p=planKeywordMap(rows);assert.equal(p.conflicts.length,1);assert.equal(p.conflicts[0].entries.length,2);
 const a=new Map(p.assignments.map(x=>[keywordEntryKey(x),x.keyword]));const updated=rows.map(r=>({...r,focusKeyword:a.get(keywordEntryKey(r))??r.focusKeyword}));
 assert.equal(planKeywordMap(updated).assignments.length,0);assert.equal(updated.at(-1).focusKeyword,rows.at(-1).focusKeyword);
});
test('British terminology only in default intro; explicit administrator text and blanks win',()=>{
 const slug='custom-software-development';assert.match(editorialDefaults(slug).answerIntro,/bespoke software development/);
 assert.equal(serviceEditorial({slug,answer_intro:'Our existing text'}).answerIntro,'Our existing text');
 assert.equal(serviceEditorial({slug,answer_intro:''}).answerIntro,'');
});
test('keywords remain internal, not price data, SSR metadata or public card payload',()=>{
 const row={focus_keyword:'private test focus',secondary_keywords:'private secondary'};
 const s=serviceCardFields(row);assert.equal(s.focusKeyword,undefined);assert.equal(s.secondaryKeywords,undefined);
 assert.equal(serviceCardFields(row,{admin:true}).focusKeyword,row.focus_keyword);
 const site={brand:{name:'TTS'},seo:{baseUrl:'https://example.com'},services:[],articles:[],faqs:[],publicPaths:['/','/services']};
 const service={slug:'custom-software-development',title:'Custom Software Development',summary:'Example',focusKeyword:row.focus_keyword,secondaryKeywords:row.secondary_keywords};
 const html=renderHeadToString(buildHead({site,route:{kind:'service',service},path:'/services/custom-software-development'}));
 assert.ok(!html.includes(row.focus_keyword));assert.ok(!html.includes(row.secondary_keywords));assert.ok(!/name="keywords"/.test(html));
});
