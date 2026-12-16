// Run with Node 22: no third-party dependencies are required for these route checks.
import assert from 'node:assert/strict';
import { resolveRoute, apiPathForRoute, pageForPublicView, PUBLIC_VIEW_SOURCES, legacyHomeDestination } from '../shared/routes.js';
import { SOLUTIONS, solutionPath } from '../shared/solutionCatalog.js';
import { buildHead } from '../shared/seo.js';
const page={slug:'services',title:'Services',sections:[],noindex:false};
for(const [slug,source] of Object.entries(PUBLIC_VIEW_SOURCES)) {
  const path='/'+slug;
  assert.equal(resolveRoute(path).slug,slug);
  assert.equal(apiPathForRoute(resolveRoute(path)),`/api/public/pages/${slug}`);
  const result=pageForPublicView({...page,slug:source},path);
  assert.equal(result.slug,slug);
  assert.equal(result.sections[0].type,'page_header');
  assert.ok(result.sections.length>=3);
}
for(const solution of SOLUTIONS) {
  const path=solutionPath(solution,[]);
  const route=resolveRoute(path);
  assert.equal(route.kind,'service');
  assert.equal(apiPathForRoute(route),`/api/public/services/${solution.matches[0]}`);
  assert.equal(solutionPath(solution),`/services/${solution.matches[0]}`);
  const service={slug:solution.matches[0],title:solution.title,summary:solution.summary};
  const head=buildHead({site:{seo:{baseUrl:'https://example.com'},brand:{name:'TTS'}},route:{kind:'service',service},path});
  assert.ok(head.title.includes(solution.title));
  assert.equal(head.canonical,'https://example.com'+path);
}
assert.equal(resolveRoute('/solutions/nonexistent').kind,'notfound');
assert.equal(resolveRoute('/services/web-application-development').kind,'service');
assert.equal(resolveRoute('/portfolio/vekzors').kind,'project');
assert.equal(apiPathForRoute(resolveRoute('/')),'/api/public/pages/home');
assert.equal(legacyHomeDestination('/#quote'),'/contact');
assert.equal(legacyHomeDestination('/#main'),'/#main');
assert.equal(legacyHomeDestination('/about#tools'),'/about#tools');
console.log('PASS: route mappings, solution destinations, SEO metadata, unknown routes and legacy homepage links.');
