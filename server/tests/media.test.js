import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import sharp from 'sharp';
import { config } from '../src/config.js';
import { query, queryOne } from '../src/db.js';
import { getApp, signIn } from './helpers.js';

const png = (width = 1200, height = 800) =>
  sharp({ create: { width, height, channels: 3, background: { r: 22, g: 132, b: 232 } } })
    .png()
    .toBuffer();
const diskPath = (url) => path.join(config.uploads.dir, url.replace(/^\/media\//, ''));
const exists = (p) =>
  fs.access(p).then(
    () => true,
    () => false,
  );

describe('media library uploads', () => {
  let editor;
  let app;
  beforeAll(async () => {
    app = await getApp();
    editor = await signIn('editor');
  });

  it('validates, re-encodes and stores an image with responsive WebP/AVIF variants and a thumbnail', async () => {
    const res = await editor
      .post('/media')
      .attach('file', await png(), 'My Screenshot (final).PNG')
      .field('altText', 'A blue rectangle');
    expect(res.status).toBe(201);
    const media = res.body.data;
    expect(media).toMatchObject({ width: 1200, height: 800, alt: 'A blue rectangle', mimeType: 'image/webp', sourceMimeType: 'image/png' });
    expect(media.url).toMatch(/^\/media\/\d{4}\/\d{2}\/[a-f0-9]{16}-my-screenshot-final-1200\.webp$/);
    expect(media.sources.map((s) => s.type)).toEqual(['image/avif', 'image/webp']);
    expect(media.sources[1].srcset).toMatch(/-480\.webp 480w, .*-960\.webp 960w, .*-1200\.webp 1200w/);
    for (const url of [media.url, media.thumbUrl, ...media.sources.flatMap((s) => s.srcset.split(', ').map((x) => x.split(' ')[0]))]) {
      expect(await exists(diskPath(url)), url).toBe(true);
    }
    // Persisted in MariaDB.
    const row = await queryOne('SELECT uploaded_by, checksum_sha256 FROM media_assets WHERE id = ?', [media.id]);
    expect(Number(row.uploaded_by)).toBe(editor.user.id);
    expect(row.checksum_sha256).toMatch(/^[a-f0-9]{64}$/);
    expect(Number((await queryOne('SELECT COUNT(*) AS n FROM media_variants WHERE asset_id = ?', [media.id])).n)).toBe(6);

    // Publicly served with defensive headers and long-lived caching.
    const served = await request(app).get(media.url);
    expect(served.status).toBe(200);
    expect(served.headers['content-type']).toBe('image/webp');
    expect(served.headers['x-content-type-options']).toBe('nosniff');
    expect(served.headers['cache-control']).toContain('immutable');
  });

  it('strips EXIF metadata (including GPS) from uploads', async () => {
    const withExif = await sharp({ create: { width: 600, height: 400, channels: 3, background: '#fff' } })
      .jpeg()
      .withExif({ IFD0: { Copyright: 'Secret Owner', Make: 'TestCam' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '51/1 30/1 0/1' } })
      .toBuffer();
    expect((await sharp(withExif).metadata()).exif).toBeDefined();
    const res = await editor.post('/media').attach('file', withExif, 'photo.jpg');
    expect(res.status).toBe(201);
    const stored = await fs.readFile(diskPath(res.body.data.url));
    const meta = await sharp(stored).metadata();
    expect(meta.exif).toBeUndefined();
    expect(stored.includes(Buffer.from('Secret Owner'))).toBe(false);
  });

  it('rejects SVG, disguised files, executables, tiny and oversized images', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const cases = [
      ['logo.svg', svg, 'image/svg+xml'],
      ['evil.png', svg, 'image/png'], // wrong extension + spoofed content type
      ['shell.php.png', Buffer.from('<?php system($_GET["c"]); ?>'), 'image/png'],
      ['page.html', Buffer.from('<html><script>alert(1)</script></html>'), 'image/jpeg'],
      ['app.exe', Buffer.from('MZ\x90\x00\x03\x00\x00\x00'), 'image/png'],
      ['tiny.png', await png(4, 4), 'image/png'],
    ];
    const before = Number((await queryOne('SELECT COUNT(*) AS n FROM media_assets')).n);
    for (const [name, buffer, contentType] of cases) {
      const res = await editor.post('/media').attach('file', buffer, { filename: name, contentType });
      expect(res.status, name).toBe(422);
    }
    // Larger than MAX_UPLOAD_MB (2 MB in the test environment).
    const noise = await sharp(Buffer.from(Array.from({ length: 1600 * 1600 * 3 }, () => Math.floor(Math.random() * 256))), { raw: { width: 1600, height: 1600, channels: 3 } })
      .png()
      .toBuffer();
    expect(noise.length).toBeGreaterThan(2 * 1024 * 1024);
    expect((await editor.post('/media').attach('file', noise, 'big.png')).status).toBe(413);
    expect((await editor.post('/media')).status).toBe(422);
    expect(Number((await queryOne('SELECT COUNT(*) AS n FROM media_assets')).n)).toBe(before);
  });

  it('never trusts the client filename (path traversal)', async () => {
    const res = await editor.post('/media').attach('file', await png(300, 200), '../../../etc/passwd.png');
    expect(res.status).toBe(201);
    expect(res.body.data.url).toMatch(/^\/media\/\d{4}\/\d{2}\/[a-f0-9]{16}-passwd-300\.webp$/);
    expect(path.resolve(diskPath(res.body.data.url)).startsWith(path.resolve(config.uploads.dir))).toBe(true);
    for (const probe of ['/media/../.env', '/media/..%2F..%2F.env', '/media/%2e%2e/%2e%2e/package.json', '/media/.gitkeep']) {
      const r = await request(app).get(probe);
      expect([400, 403, 404], probe).toContain(r.status);
      expect(r.text).not.toMatch(/DB_PASSWORD|"workspaces"/);
    }
  });

  it('edits metadata, replaces the file and tracks usage; referenced media is soft-deleted, unused media is removed', async () => {
    const upload = await editor.post('/media').attach('file', await png(800, 600), 'cover.png');
    const media = upload.body.data;
    const patched = await editor.patch(`/media/${media.id}`).send({ title: 'Project cover', altText: 'Homepage of the project' });
    expect(patched.body.data).toMatchObject({ title: 'Project cover', alt: 'Homepage of the project' });
    expect((await editor.get('/media?q=Project%20cover')).body.data.map((m) => m.id)).toContain(media.id);

    const project = await editor.post('/projects').send({
      name: 'Media Usage',
      slug: `media-usage-${Date.now()}`,
      category: '',
      summary: '',
      liveUrl: '',
      liveUrlVerified: false,
      coverMediaId: media.id,
      coverAlt: '',
      featured: false,
      status: 'published',
      noindex: true,
      metaTitle: '',
      metaDescription: '',
      tags: [],
      sections: [],
      images: [],
    });
    expect(project.status).toBe(201);
    const detail = await editor.get(`/media/${media.id}`);
    expect(detail.body.data.usage.map((u) => u.label)).toContain('Project “Media Usage”');

    const replaced = await editor.post(`/media/${media.id}/replace`).attach('file', await png(640, 480), 'new.png');
    expect(replaced.status).toBe(200);
    expect(replaced.body.data).toMatchObject({ id: media.id, width: 640, height: 480, version: 2 });
    expect(await exists(diskPath(media.url))).toBe(false); // old files cleaned up
    expect(await exists(diskPath(replaced.body.data.url))).toBe(true);
    const pub = (await request(app).get(`/api/public/projects/${project.body.data.slug}`)).body.data.project;
    expect(pub.cover.url).toBe(replaced.body.data.url); // references follow the replacement

    const soft = await editor.del(`/media/${media.id}`);
    expect(soft.body.data).toMatchObject({ removed: false, softDeleted: true });
    expect(await exists(diskPath(replaced.body.data.url))).toBe(true);
    expect((await editor.get('/media?q=Project%20cover')).body.data.map((m) => m.id)).not.toContain(media.id);
    expect((await request(app).get(`/api/public/projects/${project.body.data.slug}`)).body.data.project.cover).not.toBeNull();

    await editor.del(`/projects/${project.body.data.id}`);
    const hard = await editor.del(`/media/${media.id}`);
    expect(hard.body.data).toMatchObject({ removed: true });
    expect(await exists(diskPath(replaced.body.data.url))).toBe(false);
    expect(await queryOne('SELECT id FROM media_assets WHERE id = ?', [media.id])).toBeNull();
    expect((await request(app).get(replaced.body.data.url)).status).toBe(404);
  });

  it('page content can only reference media that exists', async () => {
    const aboutId = Number((await queryOne("SELECT id FROM pages WHERE slug = 'about'")).id);
    const page = (await editor.get(`/pages/${aboutId}`)).body.data;
    const sections = JSON.parse(JSON.stringify(page.content.sections)).map((s) => (s.type === 'about' ? { ...s, data: { ...s.data, image: { mediaId: 424242, alt: '' } } } : s));
    expect((await editor.put(`/pages/${aboutId}`).send({ title: page.title, content: { sections } })).status).toBe(422);
  });

  it('upload audit entries carry no file contents', async () => {
    const root = await signIn('super_admin');
    const log = (await root.get('/audit?resourceType=media&pageSize=100')).body.data;
    expect(log.some((e) => e.action === 'media.upload')).toBe(true);
    expect(await query("SELECT id FROM audit_events WHERE resource_type = 'media' AND LENGTH(detail_json) > 4000")).toHaveLength(0);
  });
});
