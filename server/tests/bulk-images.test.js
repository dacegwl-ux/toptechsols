import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import { query } from '../src/db.js';
import { getApp, signIn } from './helpers.js';
import { matchSlot } from '../../shared/imageSlots.js';

const png = (r = 40) => sharp({ create: { width: 900, height: 540, channels: 4, background: { r, g: 120, b: 200, alpha: 1 } } }).png().toBuffer();
const parse = (v) => (typeof v === 'string' ? JSON.parse(v) : v);

describe('bulk image upload', () => {
  let app;
  let editor;
  beforeAll(async () => {
    app = await getApp();
    editor = await signIn('editor');
  });

  it('matches file names from the image list, tolerating numbers, copies and accents', () => {
    expect(matchSlot('services-digital-marketing.png')?.key).toBe('services-digital-marketing');
    expect(matchSlot('16-industries-restaurants-and-caf-s.webp')?.key).toBe('industries-restaurants-and-caf-s');
    expect(matchSlot('industries-restaurants-and-cafes (1).jpg')?.key).toBe('industries-restaurants-and-caf-s');
    expect(matchSlot('Conversion-Fluent.PNG')?.key).toBe('conversion-fluent');
    expect(matchSlot('services-find-the-right-service.webp')?.key).toBe('services-find-the-right-service');
    expect(matchSlot('holiday-photo.png')).toBeNull();
  });

  it('lists every slot with its file name and places', async () => {
    const res = await editor.get('/media/slots');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(107);
    expect(res.body.data[0]).toMatchObject({ key: 'services-custom-software-development', file: 'services-custom-software-development.webp' });
  });

  it('stores built-in card images and icons and exposes them on the public site', async () => {
    const res = await editor.post('/media/slots/packages-landing-page').attach('file', await png(), 'packages-landing-page.png');
    expect(res.status).toBe(201);
    const icon = await editor.post('/media/slots/conversion-fluent').attach('file', await png(90), '68-conversion-fluent.png');
    expect(icon.status).toBe(201);
    const site = await request(app).get('/api/public/site');
    expect(site.body.data.cardImages['packages-landing-page'].id).toBe(res.body.data.mediaId);
    expect(site.body.data.cardImages['conversion-fluent'].id).toBe(icon.body.data.mediaId);
  });

  it('stores the "Not sure which service you need?" card image', async () => {
    const res = await editor.post('/media/slots/services-find-the-right-service').attach('file', await png(60), 'services-find-the-right-service.webp');
    expect(res.status).toBe(201);
    const site = await request(app).get('/api/public/site');
    expect(site.body.data.cardImages['services-find-the-right-service'].id).toBe(res.body.data.mediaId);
  });

  it('replaces a page-section image in the draft and the live page, recording a revision', async () => {
    const [before] = await query("SELECT COUNT(*) AS n FROM content_revisions WHERE note LIKE 'Bulk image upload%'");
    const res = await editor.post('/media/slots/banner-cta').attach('file', await png(150), 'banner-cta.png');
    expect(res.status).toBe(201);
    const id = res.body.data.mediaId;
    const pages = await query('SELECT p.draft_json, r.content_json FROM pages p LEFT JOIN content_revisions r ON r.id = p.published_revision_id');
    let ctas = 0;
    for (const p of pages) {
      for (const content of [parse(p.draft_json), p.content_json && parse(p.content_json)].filter(Boolean)) {
        for (const s of content.sections ?? []) {
          if (s.type === 'cta_banner' && s.data?.image) {
            ctas += 1;
            expect(s.data.image.mediaId).toBe(id);
          }
        }
      }
    }
    if (ctas) {
      const [after] = await query("SELECT COUNT(*) AS n FROM content_revisions WHERE note LIKE 'Bulk image upload%'");
      expect(Number(after.n)).toBeGreaterThan(Number(before.n));
      expect(res.body.data.places.length).toBeGreaterThan(0);
    }
  });

  it('rejects unknown names, missing files and users without media rights', async () => {
    expect((await editor.post('/media/slots/not-a-slot').attach('file', await png(), 'x.png')).status).toBe(422);
    expect((await editor.post('/media/slots/banner-cta')).status).toBe(422);
    const viewer = await signIn('leads_manager');
    expect((await viewer.post('/media/slots/banner-cta').attach('file', await png(), 'banner-cta.png')).status).toBe(403);
  });
});
