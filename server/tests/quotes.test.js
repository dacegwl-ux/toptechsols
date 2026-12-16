import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { query, queryOne } from '../src/db.js';
import { getApp, signIn, validQuote } from './helpers.js';

const post = async (body, headers = {}) =>
  request(await getApp())
    .post('/api/quotes')
    .set(headers)
    .send(body);

describe('POST /api/quotes (public quote form)', () => {
  it('rejects invalid input with per-field messages and stores nothing', async () => {
    const before = (await queryOne('SELECT COUNT(*) AS n FROM quote_requests')).n;
    const res = await post({ fullName: 'A', email: 'not-an-email', projectType: 'Hacking', projectDetails: 'short', budgetRange: 'A million' });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('validation_error');
    expect(Object.keys(res.body.error.details.fields).sort()).toEqual(['budgetRange', 'email', 'fullName', 'projectDetails', 'projectType']);
    expect((await queryOne('SELECT COUNT(*) AS n FROM quote_requests')).n).toBe(before);
  });

  it('persists a valid request to MariaDB as "new"', async () => {
    const body = validQuote({ phone: '+92 300 1234567', budgetRange: '$500–$1,000', expectedLaunch: 'Flexible' });
    const res = await post({ ...body, elapsedMs: 9000, sourcePath: '/contact' });
    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({ received: true, duplicate: false });
    const row = await queryOne('SELECT * FROM quote_requests WHERE email = ?', [body.email]);
    expect(row).toMatchObject({
      full_name: 'Test Person',
      phone: '+92 300 1234567',
      project_type: 'Website Development',
      budget_range: '$500–$1,000',
      expected_launch: 'Flexible',
      status: 'new',
      source_path: '/contact',
    });
    expect(row.ip_hash).toMatch(/^[a-f0-9]{64}$/); // only a salted hash of the IP is stored
  });

  it('stores hostile strings verbatim (parameterised SQL) without executing them', async () => {
    const body = validQuote({ fullName: "Robert'); DROP TABLE quote_requests;--", projectDetails: `<script>alert(1)</script> ' OR '1'='1 ${Date.now()} padding text` });
    expect((await post(body)).status).toBe(201);
    const row = await queryOne('SELECT full_name, project_details FROM quote_requests WHERE email = ?', [body.email]);
    expect(row.full_name).toBe("Robert'); DROP TABLE quote_requests;--");
    expect(row.project_details).toContain('<script>alert(1)</script>');
  });

  it('is idempotent: the same Idempotency-Key creates one record', async () => {
    const body = validQuote();
    const key = `key-${Date.now()}-abcdefghij`;
    const first = await post(body, { 'Idempotency-Key': key });
    const second = await post(body, { 'Idempotency-Key': key });
    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    expect(second.body.data.duplicate).toBe(true);
    expect((await queryOne('SELECT COUNT(*) AS n FROM quote_requests WHERE email = ?', [body.email])).n).toBe(1);
    expect((await post(body, { 'Idempotency-Key': 'short' })).status).toBe(400);
  });

  it('de-duplicates an identical resubmission without a key', async () => {
    const body = validQuote();
    await post(body);
    const again = await post(body);
    expect(again.body.data.duplicate).toBe(true);
    expect((await queryOne('SELECT COUNT(*) AS n FROM quote_requests WHERE email = ?', [body.email])).n).toBe(1);
  });

  it('flags honeypot and too-fast submissions as spam', async () => {
    const bot = validQuote({ website: 'http://spam.example' });
    const fast = validQuote();
    expect((await post(bot)).status).toBe(201);
    expect((await post({ ...fast, elapsedMs: 300 })).status).toBe(201);
    expect((await queryOne('SELECT status FROM quote_requests WHERE email = ?', [bot.email])).status).toBe('spam');
    expect((await queryOne('SELECT status FROM quote_requests WHERE email = ?', [fast.email])).status).toBe('spam');
    // Spam is hidden from the default admin list but can be reviewed with the status filter.
    const admin = await signIn('leads_manager');
    const list = await admin.get(`/quotes?q=${encodeURIComponent(bot.email)}`);
    expect(list.body.data).toHaveLength(0);
    const spam = await admin.get(`/quotes?status=spam&q=${encodeURIComponent(bot.email)}`);
    expect(spam.body.data).toHaveLength(1);
  });

  it('rejects non-JSON and oversized bodies', async () => {
    const app = await getApp();
    const form = await request(app).post('/api/quotes').type('form').send({ fullName: 'x' });
    expect(form.status).toBe(400);
    const big = await request(app)
      .post('/api/quotes')
      .send(validQuote({ projectDetails: 'x'.repeat(40_000) }));
    expect(big.status).toBe(413);
  });

  it('is rate limited', async () => {
    const strict = await createApp({ ssr: false, limits: { quote: { windowMs: 60_000, max: 2 } } });
    const statuses = [];
    for (let i = 0; i < 4; i += 1) statuses.push((await request(strict).post('/api/quotes').send(validQuote())).status);
    expect(statuses).toEqual([201, 201, 429, 429]);
  });

  it('uses the admin-configured options', async () => {
    const admin = await signIn('editor');
    const current = (await admin.get('/settings')).body.data.settings.quoteForm;
    const saved = await admin.put('/settings/quoteForm').send({ ...current, projectTypes: [...current.projectTypes, 'Landing Page'] });
    expect(saved.status).toBe(200);
    expect((await post(validQuote({ projectType: 'Landing Page' }))).status).toBe(201);
    await admin.put('/settings/quoteForm').send(current);
    expect((await post(validQuote({ projectType: 'Landing Page' }))).status).toBe(422);
  });
});

describe('quotes CRM (admin)', () => {
  it('lists, searches, filters, sorts and paginates', async () => {
    const admin = await signIn('leads_manager');
    const tag = `crm${Date.now()}`;
    for (const name of ['Alpha', 'Bravo', 'Charlie']) await post(validQuote({ fullName: `${name} ${tag}` }));
    const all = await admin.get(`/quotes?q=${tag}&sort=name&dir=asc&pageSize=2`);
    expect(all.status).toBe(200);
    expect(all.body.meta).toMatchObject({ total: 3, totalPages: 2, page: 1 });
    expect(all.body.data.map((q) => q.fullName)).toEqual([`Alpha ${tag}`, `Bravo ${tag}`]);
    const page2 = await admin.get(`/quotes?q=${tag}&sort=name&dir=asc&pageSize=2&page=2`);
    expect(page2.body.data.map((q) => q.fullName)).toEqual([`Charlie ${tag}`]);
    // A hostile sort value falls back to the default instead of reaching SQL.
    const hostile = await admin.get(`/quotes?q=${tag}&sort=created_at;DROP TABLE x`);
    expect(hostile.status).toBe(200);
    const none = await admin.get(`/quotes?q=${tag}&status=closed`);
    expect(none.body.data).toHaveLength(0);
  });

  it('supports the full lifecycle: status, assignment, notes, delete, restore, purge', async () => {
    const manager = await signIn('leads_manager');
    const body = validQuote();
    await post(body);
    const id = Number((await queryOne('SELECT id FROM quote_requests WHERE email = ?', [body.email])).id);

    const detail = await manager.get(`/quotes/${id}`);
    expect(detail.body.data).toMatchObject({ email: body.email, status: 'new', notes: [] });

    for (const status of ['contacted', 'in_progress', 'closed']) {
      const res = await manager.patch(`/quotes/${id}`).send({ status });
      expect(res.body.data.status).toBe(status);
    }
    expect((await manager.patch(`/quotes/${id}`).send({ status: 'nonsense' })).status).toBe(422);
    expect((await manager.patch(`/quotes/${id}`).send({ assignedTo: manager.user.id })).body.data.assignedTo).toBe(manager.user.id);

    const note = await manager.post(`/quotes/${id}/notes`).send({ body: 'Called the client — private note.' });
    expect(note.status).toBe(201);
    expect((await manager.get(`/quotes/${id}`)).body.data.notes[0].body).toBe('Called the client — private note.');

    expect((await manager.del(`/quotes/${id}`)).body.data).toEqual({ deleted: true, permanent: false });
    expect((await manager.get(`/quotes?q=${encodeURIComponent(body.email)}`)).body.data).toHaveLength(0);
    expect((await manager.get(`/quotes?deleted=only&q=${encodeURIComponent(body.email)}`)).body.data).toHaveLength(1);
    expect((await manager.post(`/quotes/${id}/restore`)).status).toBe(200);

    // Permanent deletion is reserved for super admins.
    expect((await manager.del(`/quotes/${id}?permanent=1`)).status).toBe(403);
    const root = await signIn('super_admin');
    expect((await root.del(`/quotes/${id}?permanent=1`)).body.data.permanent).toBe(true);
    expect(await queryOne('SELECT id FROM quote_requests WHERE id = ?', [id])).toBeNull();
    expect(await queryOne('SELECT id FROM quote_notes WHERE quote_id = ?', [id])).toBeNull();
  });

  it('exports CSV with formula-injection protection', async () => {
    const manager = await signIn('leads_manager');
    const tag = `csv${Date.now()}`;
    await post(validQuote({ fullName: `=cmd|calc ${tag}`, projectDetails: `@SUM(1+1) please build a website ${tag}` }));
    const res = await manager.get(`/quotes/export.csv?q=${tag}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.headers['content-disposition']).toContain('attachment');
    expect(res.text).toContain(`'=cmd|calc ${tag}`);
    expect(res.text).toContain(`'@SUM(1+1)`);
    expect(res.text).not.toMatch(/(^|,)=cmd/m);
  });

  it('retention job purges soft-deleted and expired requests only', async () => {
    const root = await signIn('super_admin');
    const old = validQuote();
    const gone = validQuote();
    const keep = validQuote();
    for (const b of [old, gone, keep]) await post(b);
    await query("UPDATE quote_requests SET status = 'closed', updated_at = (UTC_TIMESTAMP() - INTERVAL 400 DAY) WHERE email = ?", [old.email]);
    await query('UPDATE quote_requests SET deleted_at = (UTC_TIMESTAMP() - INTERVAL 60 DAY) WHERE email = ?', [gone.email]);
    await root.put('/settings/retention').send({ quoteRetentionDays: 365, purgeDeletedAfterDays: 30 });
    const run = await root.post('/quotes/retention/run');
    expect(run.status).toBe(200);
    expect(run.body.data.purgedDeleted).toBeGreaterThanOrEqual(1);
    expect(run.body.data.purgedOld).toBeGreaterThanOrEqual(1);
    expect(await queryOne('SELECT id FROM quote_requests WHERE email = ?', [old.email])).toBeNull();
    expect(await queryOne('SELECT id FROM quote_requests WHERE email = ?', [gone.email])).toBeNull();
    expect(await queryOne('SELECT id FROM quote_requests WHERE email = ?', [keep.email])).not.toBeNull();
    await root.put('/settings/retention').send({ quoteRetentionDays: 0, purgeDeletedAfterDays: 30 });
    expect((await (await signIn('leads_manager')).post('/quotes/retention/run')).status).toBe(403);
  });
});
