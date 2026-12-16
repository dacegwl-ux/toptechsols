import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { queryOne } from '../src/db.js';
import { analyse, __test } from '../src/services/auditor.js';
import { getApp, signIn } from './helpers.js';

const unique = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const post = async (path, body) =>
  request(await getApp())
    .post(path)
    .send({ elapsedMs: 9000, ...body });

describe('free website audit and free consultation leads', () => {
  it('stores an audit request with its website, goal and instant-check summary', async () => {
    const email = `audit-${unique()}@example.test`;
    const res = await post('/api/leads/audit', {
      fullName: 'Audit Person',
      email,
      websiteUrl: 'mybusiness.com',
      goal: 'Get more visitors from Google',
      notes: 'Few enquiries from the site.',
      check: { score: 64, failed: ['Meta description', 'Structured data'] },
      sourcePath: '/free-website-audit',
    });
    expect(res.status).toBe(201);
    const row = await queryOne('SELECT * FROM quote_requests WHERE email = ?', [email]);
    expect(row).toMatchObject({ lead_type: 'audit', website_url: 'https://mybusiness.com/', project_type: 'Free website audit', status: 'new' });
    expect(JSON.parse(row.extra_json)).toMatchObject({ goal: 'Get more visitors from Google', instantCheck: { score: 64, failed: ['Meta description', 'Structured data'] } });
  });

  it('rejects an invalid audit request with per-field messages', async () => {
    const res = await post('/api/leads/audit', { fullName: 'A', email: 'nope', websiteUrl: 'javascript:alert(1)', goal: 'Hack' });
    expect(res.status).toBe(422);
    expect(Object.keys(res.body.error.details.fields).sort()).toEqual(['email', 'fullName', 'goal', 'websiteUrl']);
  });

  it('stores a consultation request with the preferred date, time and time zone', async () => {
    const email = `consult-${unique()}@example.test`;
    const date = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
    const res = await post('/api/leads/consultation', {
      fullName: 'Consult Person',
      email,
      phone: '+92 300 1234567',
      topic: 'Facebook & Instagram ads',
      preferredDate: date,
      timeWindow: 'Afternoon (12:00–17:00)',
      timeZone: 'Asia/Karachi',
      message: 'We want more leads from Instagram.',
    });
    expect(res.status).toBe(201);
    const row = await queryOne('SELECT * FROM quote_requests WHERE email = ?', [email]);
    expect(row).toMatchObject({ lead_type: 'consultation', project_type: 'Facebook & Instagram ads' });
    expect(row.project_details).toContain(`Preferred time: ${date} · Afternoon (12:00–17:00) · Asia/Karachi`);
  });

  it('rejects past dates and unknown topics for consultations', async () => {
    const res = await post('/api/leads/consultation', {
      fullName: 'Consult Person',
      email: `c-${unique()}@example.test`,
      topic: 'Free money',
      preferredDate: '2001-01-01',
      timeWindow: 'Any time',
      message: 'Hello there, a question.',
    });
    expect(res.status).toBe(422);
    expect(Object.keys(res.body.error.details.fields).sort()).toEqual(['preferredDate', 'topic']);
  });

  it('lets lead managers filter by lead type', async () => {
    const admin = await signIn('leads_manager');
    const audits = await admin.get('/quotes?type=audit&pageSize=100');
    expect(audits.status).toBe(200);
    expect(audits.body.data.length).toBeGreaterThan(0);
    expect(audits.body.data.every((q) => q.leadType === 'audit')).toBe(true);
    expect(audits.body.data[0].websiteUrl).toMatch(/^https:\/\//);
  });
});

describe('instant website check', () => {
  it('refuses private, loopback, link-local and odd targets', async () => {
    for (const [url, message] of [
      ['127.0.0.1', /domain name/],
      ['http://169.254.169.254/latest/meta-data', /domain name/],
      ['http://[::1]/', /domain name|valid website/],
      ['https://example.com:8443/', /standard web ports/],
      ['file:///etc/passwd', /valid website/],
      ['localhost', /valid website/],
    ]) {
      const res = await post('/api/site-check', { url });
      expect(res.status, url).toBe(422);
      expect(res.body.error.message, url).toMatch(message);
    }
  });

  it('classifies addresses so DNS answers pointing inside the network are refused', () => {
    const { isPublicIp } = __test;
    for (const ip of ['10.0.0.5', '127.0.0.1', '169.254.169.254', '172.16.3.4', '192.168.1.1', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1']) {
      expect(isPublicIp(ip), ip).toBe(false);
    }
    for (const ip of ['93.184.216.34', '8.8.8.8', '2606:4700::1111']) expect(isPublicIp(ip), ip).toBe(true);
  });

  it('scores a page and explains each finding', () => {
    const good = analyse(
      {
        body: `<!doctype html><html lang="en"><head><title>Custom Website Design for Small Businesses | Example</title>
          <meta name="description" content="We design fast, mobile-friendly websites for small businesses, with SEO built in and clear calls to action.">
          <meta name="viewport" content="width=device-width, initial-scale=1"><link rel="canonical" href="https://example.com/">
          <meta property="og:title" content="Example"><meta property="og:image" content="https://example.com/og.png">
          <script type="application/ld+json">{}</script></head><body><h1>Websites that work</h1><img src="a.png" alt="A"></body></html>`,
        finalUrl: 'https://example.com/',
        firstByteMs: 300,
        totalMs: 450,
        headers: {},
        encoding: 'br',
      },
      { robots: true, sitemap: true },
    );
    expect(good.score).toBe(100);
    expect(good.grade).toBe('Good');

    const poor = analyse(
      {
        body: '<html><head></head><body><img src=a><h1>a</h1><h1>b</h1></body></html>',
        finalUrl: 'http://x.com/',
        firstByteMs: 2500,
        totalMs: 3000,
        headers: { 'x-robots-tag': 'noindex' },
        encoding: '',
      },
      { robots: false, sitemap: false },
    );
    expect(poor.grade).toBe('Poor');
    const byId = Object.fromEntries(poor.checks.map((c) => [c.id, c]));
    expect(byId.https.status).toBe('fail');
    expect(byId.title.status).toBe('fail');
    expect(byId.mobile.status).toBe('fail');
    expect(byId.indexable.status).toBe('fail');
    expect(byId.h1.detail).toMatch(/2 H1 headings/);
  });
});

describe('articles on the public site', () => {
  it('lists published pages with a category, newest first, with reading time', async () => {
    const site = (await request(await getApp()).get('/api/public/site')).body.data;
    expect(Array.isArray(site.articles)).toBe(true);
    expect(site.leads.timeWindows.length).toBeGreaterThan(0);
    for (const a of site.articles) {
      expect(a.category).toBeTruthy();
      expect(a.readingMinutes).toBeGreaterThanOrEqual(2);
    }
  });
});
