import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isPublicLink,publicationStatus,publicationTime} from '../shared/publicVisibility.js';
import {resolveRoute,pagePath} from '../shared/routes.js';
import {DEFAULT_THEME,validateTheme,themeVariables} from '../shared/contrast.js';
import {can} from '../shared/permissions.js';
const base=new Date('2026-12-09T00:00:00Z');
test('one live article and a two-day publishing cadence',()=>{
  assert.equal(publicationStatus(1,base,base.getTime()),'published');
  assert.equal(publicationStatus(2,publicationTime(base,1),base.getTime()),'scheduled');
  assert.equal(publicationTime(base,1).toISOString(),'2026-12-11T00:00:00.000Z');
  assert.equal(publicationTime(base,2).toISOString(),'2026-12-13T00:00:00.000Z');
  assert.equal(publicationStatus(2,publicationTime(base,1),publicationTime(base,1).getTime()),'published');
  assert.equal(publicationStatus(null,base,base.getTime()),'draft');
});
test('disabled Packages links are excluded including legacy home anchor',()=>{
 const site={publicPaths:['/','/services','/blog']};
 for(const url of ['/packages','/packages?source=home','/#packages']) assert.equal(isPublicLink(site,url),false);
 assert.equal(isPublicLink(site,'/services'),true);
 assert.equal(isPublicLink(site,'https://example.com'),true);
 assert.equal(isPublicLink({publicPaths:['/packages']},'/packages'),true);
});
test('managed solution routes map to canonical paths',()=>{
 assert.equal(pagePath('solution-custom-software'),'/solutions/custom-software');
 assert.deepEqual(resolveRoute('/solutions/custom-software'),{kind:'service',slug:'custom-software-development',path:'/services/custom-software-development'});
 assert.equal(resolveRoute('/solution-custom-software').kind,'notfound');
});
test('approved theme is accessible and valid edits change the theme variables',()=>{
 assert.deepEqual(validateTheme(DEFAULT_THEME),[]);
 assert.equal(themeVariables(DEFAULT_THEME)['--tts-red'],'#C62828');
 assert.equal(themeVariables({...DEFAULT_THEME,red:'#8E1B1B'})['--tts-red'],'#8E1B1B');
});
test('publishing privileges exclude leads-only accounts',()=>{
 assert.equal(can('editor','content:publish'),true);
 assert.equal(can('super_admin','content:publish'),true);
 assert.equal(can('leads_manager','content:publish'),false);
});
