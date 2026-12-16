import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { query, queryOne } from '../src/db.js';
import { getApp, signIn } from './helpers.js';

const strip = (v) => {
  if (Array.isArray(v)) return v.map(strip);
  if (v && typeof v === 'object')
    return Object.fromEntries(
      Object.entries(v)
        .filter(([k]) => k !== 'media')
        .map(([k, x]) => [k, strip(x)]),
    );
  return v;
};

describe('content management: draft → preview → publish → rollback', () => {
  let app;
  let editor;
  let aboutId;
  const publicAbout = async () => (await request(app).get('/api/public/pages/about')).body.data.page;
  const header = (page) => page.sections.find((s) => s.id === 'header').data.heading;

  beforeAll(async () => {
    app = await getApp();
    editor = await signIn('editor');
    aboutId = Number((await queryOne("SELECT id FROM pages WHERE slug = 'about'")).id);
  });

  it('a saved draft is not public, preview shows it, publish makes it live, rollback restores', async () => {
    const original = header(await publicAbout());
    const page = (await editor.get(`/pages/${aboutId}`)).body.data;
    const sections = strip(page.content.sections).map((s) => (s.id === 'header' ? { ...s, data: { ...s.data, heading: 'About — edited draft' } } : s));

    const saved = await editor.put(`/pages/${aboutId}`).send({ title: page.title, content: { sections } });
    expect(saved.status).toBe(200);
    expect(saved.body.data.hasUnpublishedChanges).toBe(true);
    expect(header(await publicAbout())).toBe(original); // still the old version publicly

    const preview = await editor.post(`/content/${aboutId}/preview`).send({});
    expect(preview.status).toBe(200);
    expect(preview.headers['cache-control']).toBe('no-store');
    expect(header(preview.body.data.route.page)).toBe('About — edited draft');
    expect(preview.body.data.route.page.noindex).toBe(true);
    expect((await request(app).post(`/api/admin/content/${aboutId}/preview`).send({})).status).toBe(401); // never public

    const published = await editor.post(`/content/${aboutId}/publish`).send({ note: 'Heading update' });
    expect(published.status).toBe(200);
    expect(published.body.data.page.hasUnpublishedChanges).toBe(false);
    expect(header(await publicAbout())).toBe('About — edited draft'); // live on the very next request

    const revisions = (await editor.get(`/pages/${aboutId}/revisions`)).body.data;
    expect(revisions[0]).toMatchObject({ kind: 'publish', isPublished: true, note: 'Heading update' });
    const first = revisions[revisions.length - 1];
    expect(first.kind).toBe('seed');

    const rolled = await editor.post(`/content/${aboutId}/rollback`).send({ revisionId: first.id });
    expect(rolled.status).toBe(200);
    expect(header(await publicAbout())).toBe(original);
    const after = (await editor.get(`/pages/${aboutId}/revisions`)).body.data;
    expect(after[0].kind).toBe('rollback'); // history is append-only
    expect(after).toHaveLength(revisions.length + 1);
    expect((await editor.post(`/content/${aboutId}/rollback`).send({ revisionId: 999999 })).status).toBe(404);
  });

  it('hidden sections and hidden placeholders never reach the public site', async () => {
    const page = await publicAbout();
    expect(page.sections.some((s) => s.id === 'background')).toBe(false);
    expect(JSON.stringify(page)).not.toContain('PLACEHOLDER');
  });

  it('sanitises content and rejects invalid documents', async () => {
    const created = await editor.post('/pages').send({ title: 'Security Check', slug: 'security-check' });
    expect(created.status).toBe(201);
    const id = created.body.data.id;
    const saved = await editor.put(`/pages/${id}`).send({
      title: 'Security Check',
      content: {
        sections: [
          { id: 'header', type: 'page_header', visible: true, data: { eyebrow: '', heading: '<b>Bold</b> heading', intro: '' } },
          {
            id: 'body',
            type: 'rich_text',
            visible: true,
            data: { heading: '', html: '<p>Fine</p><script>alert(1)</script><a href="javascript:alert(2)">x</a><img src=x onerror=alert(3)>' },
          },
          { id: 'cta', type: 'cta_banner', visible: true, data: { heading: 'Go', text: '', cta: { label: 'Click', url: 'javascript:alert(4)' } }, extra: 'ignored' },
        ],
      },
    });
    expect(saved.status).toBe(200);
    const sections = saved.body.data.content.sections;
    expect(sections[1].data.html).toBe('<p>Fine</p><a>x</a>');
    expect(sections[2].data.cta.url).toBe('');
    expect(sections[2].extra).toBeUndefined();

    const bad = [
      { sections: [{ id: 'x', type: 'not_a_type', visible: true, data: {} }] },
      { sections: [{ id: 'Bad Id!', type: 'rich_text', visible: true, data: {} }] },
      {
        sections: [
          { id: 'a', type: 'rich_text', data: {} },
          { id: 'a', type: 'rich_text', data: {} },
        ],
      },
    ];
    for (const content of bad) expect((await editor.put(`/pages/${id}`).send({ title: 'Security Check', content })).status).toBe(422);
    expect((await editor.put(`/pages/${id}`).send({ title: '', content: { sections: [] } })).status).toBe(422);

    // Unpublished → 404 publicly; published → reachable and in the sitemap; unpublished again → gone.
    expect((await request(app).get('/api/public/pages/security-check')).status).toBe(404);
    expect((await editor.post(`/content/${id}/publish`).send({})).status).toBe(200);
    expect((await request(app).get('/api/public/pages/security-check')).status).toBe(200);
    expect((await request(app).get('/sitemap.xml')).text).toContain('/security-check');
    expect((await editor.post(`/pages/${id}/unpublish`)).status).toBe(200);
    expect((await request(app).get('/api/public/pages/security-check')).status).toBe(404);
    expect((await request(app).get('/sitemap.xml')).text).not.toContain('/security-check');
    expect((await editor.del(`/pages/${id}`)).status).toBe(200);
  });

  it('protects reserved addresses and built-in pages', async () => {
    for (const slug of ['admin', 'api', 'portfolio', 'home', 'media']) expect((await editor.post('/pages').send({ title: 'X', slug })).status, slug).toBe(422);
    expect((await editor.post('/pages').send({ title: 'About again', slug: 'about' })).status).toBe(409);
    expect((await editor.del(`/pages/${aboutId}`)).status).toBe(409);
    const homeId = Number((await queryOne("SELECT id FROM pages WHERE slug = 'home'")).id);
    expect((await editor.post(`/pages/${homeId}/unpublish`)).status).toBe(409);
  });

  it('section-level endpoints add, toggle, reorder and remove blocks in the draft', async () => {
    const created = await editor.post('/pages').send({ title: 'Blocks', slug: `blocks-${Date.now()}` });
    const id = created.body.data.id;
    expect((await editor.post(`/pages/${id}/sections`).send({ type: 'rich_text', id: 'extra' })).status).toBe(201);
    expect((await editor.patch(`/pages/${id}/sections/extra`).send({ visible: false, data: { heading: 'Hello' } })).status).toBe(200);
    const reordered = await editor.post(`/pages/${id}/sections/reorder`).send({ ids: ['extra', 'header'] });
    expect(reordered.body.data.map((s) => s.id)).toEqual(['extra', 'header']);
    expect(reordered.body.data[0]).toMatchObject({ visible: false, data: { heading: 'Hello' } });
    expect((await editor.post(`/pages/${id}/sections/reorder`).send({ ids: ['extra'] })).status).toBe(422);
    expect((await editor.del(`/pages/${id}/sections/extra`)).body.data.map((s) => s.id)).toEqual(['header']);
    await editor.del(`/pages/${id}`);
  });

  it('SEO metadata is validated and served', async () => {
    const res = await editor
      .patch(`/pages/${aboutId}/meta`)
      .send({ metaTitle: 'About Sikandar', metaDescription: 'Custom description.', canonicalUrl: '', noindex: false, ogMediaId: null });
    expect(res.status).toBe(200);
    expect((await publicAbout()).metaTitle).toBe('About Sikandar');
    expect(
      (await editor.patch(`/pages/${aboutId}/meta`).send({ metaTitle: '', metaDescription: '', canonicalUrl: 'javascript:alert(1)', noindex: false, ogMediaId: null })).status,
    ).toBe(422);
    expect((await editor.patch(`/pages/${aboutId}/meta`).send({ metaTitle: '', metaDescription: '', canonicalUrl: '', noindex: false, ogMediaId: 987654 })).status).toBe(422);
    await editor.patch(`/pages/${aboutId}/meta`).send({
      metaTitle: '',
      metaDescription: 'About TopTechSolutions, a web development and design team creating modern, responsive and user-friendly websites for businesses, institutions and brands.',
      canonicalUrl: '',
      noindex: false,
      ogMediaId: null,
    });
  });
});

describe('collections', () => {
  it('FAQ CRUD + reorder is reflected publicly; drafts stay hidden', async () => {
    const app = await getApp();
    const editor = await signIn('editor');
    const created = await editor.post('/faqs').send({ question: 'Is this a test?', answerHtml: '<p>Yes.</p><script>x</script>', icon: 'clock', status: 'draft' });
    expect(created.status).toBe(201);
    expect(created.body.data.answerHtml).toBe('<p>Yes.</p>');
    const id = created.body.data.id;
    const questions = async () => (await request(app).get('/api/public/site')).body.data.faqs.map((f) => f.question);
    expect(await questions()).not.toContain('Is this a test?');
    await editor.put(`/faqs/${id}`).send({ question: 'Is this a test?', answerHtml: '<p>Yes.</p>', icon: 'clock', status: 'published' });
    expect(await questions()).toContain('Is this a test?');
    const all = (await editor.get('/faqs')).body.data;
    await editor.post('/faqs/reorder').send({ ids: [id, ...all.filter((f) => f.id !== id).map((f) => f.id)] });
    expect((await questions())[0]).toBe('Is this a test?');
    expect((await editor.post('/faqs').send({ question: '', answerHtml: '', icon: 'nope', status: 'published' })).status).toBe(422);
    expect((await editor.del(`/faqs/${id}`)).status).toBe(200);
    expect(await questions()).not.toContain('Is this a test?');
  });

  it('projects: unverified live links and drafts are never public; noindex projects stay out of the sitemap', async () => {
    const app = await getApp();
    const editor = await signIn('editor');
    const base = {
      name: 'Test Project',
      slug: '',
      category: 'Demo',
      summary: 'A test.',
      liveUrl: 'https://example.com/',
      liveUrlVerified: false,
      coverMediaId: null,
      coverAlt: '',
      featured: true,
      status: 'draft',
      noindex: false,
      metaTitle: '',
      metaDescription: '',
      tags: ['React', 'React', 'MariaDB'],
      sections: [{ heading: 'Scope', bodyHtml: '<p>Body</p>' }],
      images: [],
    };
    const created = await editor.post('/projects').send({ ...base, slug: `test-project-${Date.now()}` });
    expect(created.status).toBe(201);
    const { id, slug } = created.body.data;
    expect(created.body.data.tags).toEqual(['React', 'MariaDB']);
    expect((await request(app).get(`/api/public/projects/${slug}`)).status).toBe(404);
    const published = await editor.put(`/projects/${id}`).send({ ...base, slug, status: 'published' });
    expect(published.status).toBe(200);
    const pub = (await request(app).get(`/api/public/projects/${slug}`)).body.data.project;
    expect(pub.liveUrl).toBe(''); // not verified → not exposed
    expect(pub.sections[0]).toEqual({ heading: 'Scope', bodyHtml: '<p>Body</p>' });
    expect((await request(app).get('/sitemap.xml')).text).toContain(`/portfolio/${slug}`);
    await editor.put(`/projects/${id}`).send({ ...base, slug, status: 'published', liveUrlVerified: true, noindex: true });
    expect((await request(app).get(`/api/public/projects/${slug}`)).body.data.project.liveUrl).toBe('https://example.com/');
    expect((await request(app).get('/sitemap.xml')).text).not.toContain(`/portfolio/${slug}`);
    expect((await editor.put(`/projects/${id}`).send({ ...base, slug, liveUrl: '', liveUrlVerified: true })).status).toBe(422);
    expect((await editor.put(`/projects/${id}`).send({ ...base, slug, liveUrl: 'javascript:alert(1)' })).status).toBe(422);
    expect((await editor.post('/projects').send({ ...base, slug })).status).toBe(409);
    expect((await editor.del(`/projects/${id}`)).status).toBe(200);
  });

  it('team members: CRUD, drafts hidden, photo must exist, editors only', async () => {
    const app = await getApp();
    const editor = await signIn('editor');
    const names = async () => (await request(app).get('/api/public/site')).body.data.team.map((m) => m.name);
    expect(await names()).toEqual(['Sikandar Iqbal', 'Muhammad Jamshaid']);
    const created = await editor.post('/team').send({ name: 'Test Person', role: 'Tester', bio: 'Bio.', photoMediaId: null, photoAlt: '', status: 'draft' });
    expect(created.status).toBe(201);
    expect(await names()).not.toContain('Test Person');
    const id = created.body.data.id;
    expect((await editor.put(`/team/${id}`).send({ name: 'Test Person', role: 'Tester', bio: '', photoMediaId: 987654, photoAlt: '', status: 'published' })).status).toBe(422);
    expect((await editor.put(`/team/${id}`).send({ name: 'Test Person', role: 'Tester', bio: '', photoMediaId: null, photoAlt: '', status: 'published' })).status).toBe(200);
    expect(await names()).toContain('Test Person');
    expect((await editor.post('/team').send({ name: '', role: '', bio: '', photoMediaId: null, photoAlt: '', status: 'published' })).status).toBe(422);
    expect((await (await signIn('leads_manager')).get('/team')).status).toBe(403);
    expect((await editor.del(`/team/${id}`)).status).toBe(200);
    expect(await names()).not.toContain('Test Person');
  });

  it('the rebrand upgrade is recorded once and never overwrites edited text', async () => {
    const { runUpgrades } = await import('../src/cli/upgrades.js');
    const root = await signIn('super_admin');
    const brand = (await root.get('/settings')).body.data.settings.brand;
    expect(brand.name).toBe('TopTechSolutions');
    // The layout upgrade (images, new services) is exercised by the browser tests; keep this database on the starter content.
    await query("INSERT IGNORE INTO content_upgrades (name) VALUES ('2026-12-design-layout'), ('2026-12-arctic-cyan-titles'), ('2026-12-leads-audit-marketing')");
    await runUpgrades({ log: () => {} }); // record every pending upgrade first
    // Simulate a site seeded before the rebrand whose owner already renamed it to something else.
    await root.put('/settings/brand').send({ ...brand, name: 'Owner Chosen Name' });
    await query("DELETE FROM content_upgrades WHERE name = '2026-11-rebrand-toptechsolutions-team'");
    expect(await runUpgrades({ log: () => {} })).toBe(1);
    expect((await root.get('/settings')).body.data.settings.brand.name).toBe('Owner Chosen Name');
    expect(await runUpgrades({ log: () => {} })).toBe(0);
    const home = (await request(await getApp()).get('/api/public/pages/home')).body.data.page;
    expect(home.sections.filter((s) => s.type === 'team')).toHaveLength(1);
    await root.put('/settings/brand').send(brand);
  });

  it('navigation rejects unsafe URLs; social links need a URL and verification to appear', async () => {
    const app = await getApp();
    const editor = await signIn('editor');
    expect((await editor.post('/navigation').send({ location: 'header', label: 'Bad', url: 'javascript:alert(1)', newTab: false, visible: true })).status).toBe(422);
    const link = await editor.post('/navigation').send({ location: 'footer_legal', label: 'Terms test', url: '/terms', newTab: false, visible: true });
    expect(link.status).toBe(201);
    expect((await request(app).get('/api/public/site')).body.data.navigation.footer_legal.map((n) => n.label)).toContain('Terms test');
    await editor.del(`/navigation/${link.body.data.id}`);

    const social = (await editor.get('/social-links')).body.data[0];
    const body = { platform: social.platform, label: social.label, url: 'https://www.linkedin.com/in/example', verified: false, visible: true };
    expect((await editor.put(`/social-links/${social.id}`).send({ ...body, url: '', verified: true })).status).toBe(422);
    await editor.put(`/social-links/${social.id}`).send(body);
    expect((await request(app).get('/api/public/site')).body.data.social).toHaveLength(0);
    await editor.put(`/social-links/${social.id}`).send({ ...body, verified: true });
    expect((await request(app).get('/api/public/site')).body.data.social).toHaveLength(1);
    await editor.put(`/social-links/${social.id}`).send({ ...body, url: '', verified: false });
  });

  it('redirects are validated', async () => {
    const editor = await signIn('editor');
    expect((await editor.post('/redirects').send({ fromPath: '/admin/x', toUrl: '/', statusCode: 301, active: true })).status).toBe(422);
    expect((await editor.post('/redirects').send({ fromPath: '/loop', toUrl: '/loop', statusCode: 301, active: true })).status).toBe(422);
    const ok = await editor.post('/redirects').send({ fromPath: '/old-page/', toUrl: '/about', statusCode: 301, active: true });
    expect(ok.status).toBe(201);
    expect(ok.body.data.fromPath).toBe('/old-page');
    expect((await editor.post('/redirects').send({ fromPath: '/old-page', toUrl: '/contact', statusCode: 302, active: true })).status).toBe(409);
    expect((await editor.post('/redirects').send({ fromPath: '/about', toUrl: '/old-page', statusCode: 301, active: true })).status).toBe(409);
    await editor.del(`/redirects/${ok.body.data.id}`);
  });
});

describe('settings', () => {
  it('theme changes are blocked when contrast would fail', async () => {
    const root = await signIn('super_admin');
    const theme = (await root.get('/settings')).body.data.settings.theme;
    const bad = await root.put('/settings/theme').send({ ...theme, navy: '#A9C7E8' });
    expect(bad.status).toBe(422);
    expect(JSON.stringify(bad.body.error)).toMatch(/contrast/i);
    const good = await root.put('/settings/theme').send({ ...theme, blue: '#1273D4' });
    expect(good.status).toBe(200);
    expect((await request(await getApp()).get('/api/public/site')).body.data.theme.blue).toBe('#1273D4');
    await root.put('/settings/theme').send(theme);
  });

  it('validates contact details, analytics IDs and notification recipients', async () => {
    const root = await signIn('super_admin');
    expect((await root.put('/settings/contact').send({ email: 'not-an-email', phone: '', whatsapp: '', location: '' })).status).toBe(422);
    expect((await root.put('/settings/integrations').send({ analyticsId: '<script>' })).status).toBe(422);
    expect((await root.put('/settings/notifications').send({ quoteEmailEnabled: true, recipients: ['nope'] })).status).toBe(422);
    expect((await root.put('/settings/unknown').send({})).status).toBe(404);
    const saved = await root.put('/settings/contact').send({ email: 'hello@example.test', phone: '', whatsapp: '', location: '' });
    expect(saved.status).toBe(200);
    expect((await request(await getApp()).get('/api/public/site')).body.data.contact).toEqual({ email: 'hello@example.test' });
    await root.put('/settings/contact').send({ email: '', phone: '', whatsapp: '', location: '' });
  });

  it('maintenance mode closes the public API and the quote form, not the admin', async () => {
    const app = await getApp();
    const root = await signIn('super_admin');
    await root.put('/settings/maintenance').send({ enabled: true, message: 'Back soon' });
    const site = await request(app).get('/api/public/site');
    expect(site.status).toBe(503);
    expect(site.headers['retry-after']).toBeDefined();
    expect((await request(app).get('/robots.txt')).text).toContain('Disallow: /');
    expect((await request(app).post('/api/quotes').send({})).status).toBe(409);
    expect((await root.get('/pages')).status).toBe(200);
    await root.put('/settings/maintenance').send({ enabled: false, message: '' });
    expect((await request(app).get('/api/public/site')).status).toBe(200);
  });

  it('every change is recorded in the audit log with actor, action and a safe diff', async () => {
    const root = await signIn('super_admin');
    const brand = (await root.get('/settings')).body.data.settings.brand;
    await root.put('/settings/brand').send({ ...brand, tagline: 'Web Developer & Designer (audit test)' });
    await root.put('/settings/brand').send(brand);
    const log = (await root.get('/audit?resourceType=settings')).body.data;
    const entry = log.find((e) => e.action === 'settings.update' && e.resourceId === 'brand' && e.detail?.tagline?.to?.includes('audit test'));
    expect(entry).toBeDefined();
    expect(entry.actor).toBe(root.user.email);
    expect(entry.detail.tagline.from).toBe(brand.tagline);
  });
});
