import {describe,expect,it} from 'vitest';
import request from 'supertest';
import {query,queryOne} from '../src/db.js';
import {getApp,signIn} from './helpers.js';

describe('database-authoritative visibility and publication scheduling',()=>{
 it('unpublishing Packages removes its public URL and all navigation links',async()=>{
  const app=await getApp();
  const admin=await signIn();
  const saved=await queryOne("SELECT id,published_revision_id,published_at,draft_dirty FROM pages WHERE slug='packages'");
  expect(saved).toBeTruthy();
  try {
   expect((await admin.post(`/pages/${saved.id}/unpublish`).send({})).status).toBe(200);
   expect((await request(app).get('/api/public/pages/packages')).status).toBe(404);
   const site=(await request(app).get('/api/public/site')).body.data;
   expect(site.publicPaths).not.toContain('/packages');
   for(const link of Object.values(site.navigation).flat()) expect(['/packages','/#packages']).not.toContain(link.url);
   expect((await request(app).get('/sitemap.xml')).text).not.toMatch(/<loc>[^<]*\/packages<\/loc>/);
  } finally {
   await query('UPDATE pages SET published_revision_id=?,published_at=?,draft_dirty=? WHERE id=?',[saved.published_revision_id,saved.published_at,saved.draft_dirty,saved.id]);
  }
 });
 it('future articles are invisible until the database publication date arrives',async()=>{
  const app=await getApp();
  const admin=await signIn();
  const slug=`cms-calendar-${Date.now()}`;
  const made=await admin.post('/pages').send({slug,title:'Calendar test'});
  expect(made.status).toBe(201);
  const id=made.body.data.id;
  try {
   expect((await admin.put(`/pages/${id}`).send({title:'Calendar test',content:{sections:[{id:'header',type:'page_header',visible:true,data:{heading:'Calendar test',intro:'',eyebrow:''}}]}})).status).toBe(200);
   expect((await admin.patch(`/pages/${id}/meta`).send({metaTitle:'',metaDescription:'',canonicalUrl:'',noindex:false,ogMediaId:null,category:'Calendar test'})).status).toBe(200);
   const scheduled=await admin.post(`/content/${id}/schedule`).send({scheduledAt:new Date(Date.now()+172800000).toISOString()});
   expect(scheduled.status).toBe(200);
   expect(scheduled.body.data.scheduled).toBe(true);
   expect((await request(app).get(`/api/public/pages/${slug}`)).status).toBe(404);
   expect((await request(app).get('/api/public/site')).body.data.articles.map(x=>x.slug)).not.toContain(slug);
   expect((await request(app).get('/sitemap.xml')).text).not.toContain(`/${slug}<`);
   await query('UPDATE pages SET published_at=UTC_TIMESTAMP()-INTERVAL 1 SECOND WHERE id=?',[id]);
   expect((await request(app).get(`/api/public/pages/${slug}`)).status).toBe(200);
   expect((await request(app).get('/api/public/site')).body.data.articles.find(x=>x.slug===slug)?.publishedAt).toBeTruthy();
   const leads=await signIn('leads_manager');
   expect((await leads.post(`/content/${id}/schedule`).send({scheduledAt:new Date(Date.now()+172800000).toISOString()})).status).toBe(403);
  } finally { await admin.post(`/pages/${id}/unpublish`).send({}); }
 });
});
