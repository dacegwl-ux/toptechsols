import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { getApp } from './helpers.js';
import { csvCell, toCsv } from '../src/lib/csv.js';
import { sanitizeRichText } from '../src/lib/sanitize.js';
import { safeUrl } from '../../shared/sections.js';
import { contrastRatio, validateTheme, DEFAULT_THEME } from '../../shared/contrast.js';
import { resolveRoute } from '../../shared/routes.js';

describe('public API', () => {
  it('reports health without leaking details', async () => {
    const res = await request(await getApp()).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { status: 'ok', db: 'up', time: expect.any(String) }, error: null, meta: null });
  });

  it('serves the published homepage with the approved section order and exact hero copy', async () => {
    const res = await request(await getApp()).get('/api/public/pages/home');
    expect(res.status).toBe(200);
    const { sections } = res.body.data.page;
    expect(sections.map((s) => s.type)).toEqual([
      'hero',
      'capabilities',
      'services',
      'packages',
      'link_grid',
      'projects',
      'differentiators',
      'process',
      'tools',
      'about',
      'team',
      'quote',
      'faq',
    ]);
    const hero = sections[0].data;
    expect(`${hero.titleLine} ${hero.titleAccent}`).toBe('Your Business. Your Vision. Our Expertise.');
    expect(hero.paragraph).toBe('We build websites that turn your ideas into a powerful online presence, helping your business connect with customers and grow.');
    expect(hero.primaryCta.label).toBe('Consult Free Before Failure');
    expect(hero.secondaryCta.label).toBe('View Portfolio');
    expect(hero.image.media.sources.map((s) => s.type)).toEqual(['image/avif', 'image/webp']);
  });

  it('site payload contains the approved content and no unverified facts', async () => {
    const res = await request(await getApp()).get('/api/public/site');
    const site = res.body.data;
    expect(site.services.map((s) => s.title)).toEqual(['Full Stack Web Development', 'UI/UX Design', 'Website Maintenance']);
    expect(site.projects.map((p) => p.name)).toEqual(['Bellavista Restaurant', 'UzEngu – English Learning', 'IQRA Signature Salon']);
    expect(site.tools.map((t) => t.label)).toContain('MariaDB');
    expect(site.tools.map((t) => t.label)).not.toContain('MongoDB');
    // Nothing unverified is exposed: no social links, no contact details, no live project links.
    expect(site.social).toEqual([]);
    expect(site.contact).toEqual({});
    expect(site.projects.every((p) => p.liveUrl === '')).toBe(true);
    // Private settings never reach the public payload.
    const text = JSON.stringify(site);
    expect(text).not.toMatch(/recipients|quoteRetentionDays|password|smtp/i);
  });

  it('does not expose unpublished pages or unknown slugs', async () => {
    const app = await getApp();
    expect((await request(app).get('/api/public/pages/terms')).status).toBe(404);
    expect((await request(app).get('/api/public/pages/does-not-exist')).status).toBe(404);
    expect((await request(app).get('/api/public/pages/..%2F..%2Fetc')).status).toBe(404);
  });

  it('has no public endpoint for reading quotes', async () => {
    const app = await getApp();
    for (const path of ['/api/quotes', '/api/quotes/1', '/api/public/quotes']) {
      const res = await request(app).get(path);
      expect(res.status).toBe(404);
    }
  });

  it('sitemap lists only published, indexable URLs; robots points to it', async () => {
    const app = await getApp();
    const sitemap = await request(app).get('/sitemap.xml');
    expect(sitemap.status).toBe(200);
    expect(sitemap.text).toContain('<loc>http://localhost:3000/</loc>');
    expect(sitemap.text).toContain('/services/website-development');
    expect(sitemap.text).not.toContain('/terms'); // unpublished
    expect(sitemap.text).not.toContain('/privacy'); // noindex until approved
    expect(sitemap.text).not.toContain('/portfolio/bellavista-restaurant'); // noindex until a real case study exists
    expect(sitemap.text).not.toContain('/admin');
    const robots = await request(app).get('/robots.txt');
    expect(robots.text).toContain('Disallow: /admin');
    expect(robots.text).toContain('Sitemap: http://localhost:3000/sitemap.xml');
  });

  it('sends security headers', async () => {
    const res = await request(await getApp()).get('/api/public/site');
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['content-security-policy']).toContain("frame-ancestors 'none'");
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('returns JSON 404 for unknown API routes', async () => {
    const res = await request(await getApp()).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('not_found');
  });
});

describe('pure helpers', () => {
  it('CSV cells are protected against formula injection', () => {
    expect(csvCell('=HYPERLINK("http://evil")')).toBe('"\'=HYPERLINK(""http://evil"")"');
    expect(csvCell('+1234')).toBe("'+1234");
    expect(csvCell('-2+3')).toBe("'-2+3");
    expect(csvCell('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(csvCell('plain, text')).toBe('"plain, text"');
    expect(toCsv(['a'], [['x']])).toBe('\uFEFFa\r\nx\r\n');
  });

  it('rich text is sanitised', () => {
    const out = sanitizeRichText(
      '<p onclick="x()">Hi <script>alert(1)</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">bad</a> <a href="https://example.com">ok</a></p><iframe src="//evil"></iframe>',
    );
    expect(out).not.toMatch(/script|onclick|onerror|javascript:|iframe|<img/i);
    expect(out).toBe('<p>Hi <a>bad</a> <a href="https://example.com/" target="_blank" rel="noopener noreferrer">ok</a></p>');
  });

  it('only safe URLs are accepted', () => {
    expect(safeUrl('/about')).toBe('/about');
    expect(safeUrl('/#faq')).toBe('/#faq');
    expect(safeUrl('https://example.com/x')).toBe('https://example.com/x');
    expect(safeUrl('mailto:someone@example.com')).toBe('mailto:someone@example.com');
    for (const bad of ['javascript:alert(1)', 'JAVASCRIPT:alert(1)', 'data:text/html,x', '//evil.example', 'vbscript:x', ' ftp://x']) expect(safeUrl(bad)).toBe('');
  });

  it('theme guard: approved palette passes, unreadable palettes are rejected', () => {
    expect(validateTheme(DEFAULT_THEME)).toEqual([]);
    expect(contrastRatio('#0B1F3A', '#FFFFFF')).toBeGreaterThan(7);
    expect(validateTheme({ ...DEFAULT_THEME, navy: '#9CC4EE' }).length).toBeGreaterThan(0);
    expect(validateTheme({ ...DEFAULT_THEME, blueStrong: '#7FB8F5' }).length).toBeGreaterThan(0);
    expect(validateTheme({ ...DEFAULT_THEME, ice: 'red' }).length).toBeGreaterThan(0);
  });

  it('route resolver only matches real public routes', () => {
    expect(resolveRoute('/')).toMatchObject({ kind: 'page', slug: 'home' });
    expect(resolveRoute('/about/')).toMatchObject({ kind: 'page', slug: 'about' });
    expect(resolveRoute('/portfolio/some-project')).toMatchObject({ kind: 'project', slug: 'some-project' });
    expect(resolveRoute('/services/ui-ux-design')).toMatchObject({ kind: 'service' });
    expect(resolveRoute('/home').kind).toBe('notfound');
    expect(resolveRoute('/a/b/c').kind).toBe('notfound');
    expect(resolveRoute('/UPPER').kind).toBe('notfound');
  });
});
