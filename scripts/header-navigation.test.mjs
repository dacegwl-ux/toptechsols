import {test} from 'node:test';
import assert from 'node:assert/strict';
import {distinctHeaderLabels} from '../shared/headerNavigation.js';
import {isPublicLink} from '../shared/publicVisibility.js';
const solutions={id:1,label:'Solutions',url:'/solutions'};
const services={id:2,label:'Solutions',url:'/services'};
test('legacy duplicate Solutions is corrected without changing URLs or order',()=>{
 const links=[solutions,services];
 assert.deepEqual(distinctHeaderLabels(links),[solutions,{...services,label:'Services'}]);
 assert.equal(services.label,'Solutions');
});
test('custom labels and standalone Solutions labels remain unchanged',()=>{
 const custom=[solutions,{...services,label:'Capabilities'}];
 assert.deepEqual(distinctHeaderLabels(custom),custom);
 assert.deepEqual(distinctHeaderLabels([services]),[services]);
});
test('the case-insensitive legacy collision is repaired',()=>{
 assert.equal(distinctHeaderLabels([solutions,{...services,label:' SOLUTIONS '}])[1].label,'Services');
});
test('disabled destinations remain absent',()=>{
 const links=[solutions,services,{id:3,label:'Packages',url:'/packages'}];
 const site={publicPaths:['/solutions','/services']};
 assert.deepEqual(distinctHeaderLabels(links.filter(x=>isPublicLink(site,x.url))).map(x=>x.label),['Solutions','Services']);
});
