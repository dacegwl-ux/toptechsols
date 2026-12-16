import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { query, queryOne } from '../src/db.js';
import { config } from '../src/config.js';
import { createUser, getApp, PASSWORD, signIn } from './helpers.js';

describe('admin authentication and sessions', () => {
  it('rejects wrong credentials with one generic message (no user enumeration)', async () => {
    const app = await getApp();
    const user = await createUser('editor');
    const wrong = await request(app).post('/api/admin/auth/login').send({ email: user.email, password: 'wrong-password-123' });
    const unknown = await request(app).post('/api/admin/auth/login').send({ email: 'nobody@example.test', password: 'wrong-password-123' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error).toEqual(unknown.body.error);
    expect(wrong.headers['set-cookie']).toBeUndefined();
  });

  it('issues an HttpOnly, SameSite=Strict session cookie and never returns the password hash', async () => {
    const app = await getApp();
    const user = await createUser('editor');
    const res = await request(app).post('/api/admin/auth/login').send({ email: user.email.toUpperCase(), password: PASSWORD });
    expect(res.status).toBe(200);
    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toMatch(/^sid=[a-f0-9]{64};/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(cookie).toMatch(/Path=\/api\/admin/i);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['x-robots-tag']).toContain('noindex');
    expect(JSON.stringify(res.body)).not.toMatch(/password|argon/i);
    expect(res.body.data.user).toMatchObject({ email: user.email, role: 'editor' });
    // Only a hash of the token is stored server-side.
    const token = cookie.match(/^sid=([a-f0-9]{64})/)[1];
    expect(await queryOne('SELECT id FROM admin_sessions WHERE token_hash = ?', [token])).toBeNull();
  });

  it('stores passwords as Argon2id hashes', async () => {
    const user = await createUser('editor');
    const row = await queryOne('SELECT password_hash FROM admin_users WHERE id = ?', [user.id]);
    expect(row.password_hash).toMatch(/^\$argon2id\$/);
  });

  it('locks the account after repeated failures', async () => {
    const app = await getApp();
    const user = await createUser('editor');
    for (let i = 0; i < config.login.maxFailures; i += 1) {
      expect((await request(app).post('/api/admin/auth/login').send({ email: user.email, password: 'bad-password-000' })).status).toBe(401);
    }
    const locked = await request(app).post('/api/admin/auth/login').send({ email: user.email, password: PASSWORD });
    expect(locked.status).toBe(429);
    expect(locked.body.error.code).toBe('account_locked');
    await query('UPDATE admin_users SET locked_until = NULL WHERE id = ?', [user.id]);
    expect((await request(app).post('/api/admin/auth/login').send({ email: user.email, password: PASSWORD })).status).toBe(200);
  });

  it('requires a session for every admin endpoint', async () => {
    const app = await getApp();
    for (const path of [
      '/dashboard',
      '/pages',
      '/quotes',
      '/media',
      '/users',
      '/settings',
      '/audit',
      '/projects',
      '/services',
      '/faqs',
      '/tools',
      '/navigation',
      '/seo/overview',
      '/auth/me',
    ]) {
      const res = await request(app).get(`/api/admin${path}`);
      expect(res.status, path).toBe(401);
    }
    expect((await request(app).post('/api/admin/content/1/publish').send({})).status).toBe(401);
  });

  it('enforces CSRF on mutations and rejects cross-site origins', async () => {
    const admin = await signIn('super_admin');
    const noToken = await admin.agent.post('/api/admin/faqs').send({ question: 'x' });
    expect(noToken.status).toBe(403);
    const badToken = await admin.agent.post('/api/admin/faqs').set('X-CSRF-Token', 'f'.repeat(64)).send({ question: 'x' });
    expect(badToken.status).toBe(403);
    const crossSite = await admin.post('/faqs').set('Origin', 'https://evil.example').send({ question: 'x' });
    expect(crossSite.status).toBe(403);
    const sameSite = await admin.post('/auth/refresh').set('Origin', 'http://localhost:3000');
    expect(sameSite.status).toBe(200);
  });

  it('logout destroys the session', async () => {
    const admin = await signIn('editor');
    expect((await admin.get('/auth/me')).status).toBe(200);
    expect((await admin.post('/auth/logout')).status).toBe(200);
    expect((await admin.get('/auth/me')).status).toBe(401);
  });

  it('expires idle and old sessions', async () => {
    const idle = await signIn('editor');
    await query('UPDATE admin_sessions SET last_seen_at = (UTC_TIMESTAMP() - INTERVAL 3 HOUR) WHERE user_id = ?', [idle.user.id]);
    expect((await idle.get('/auth/me')).status).toBe(401);
    const old = await signIn('editor');
    await query('UPDATE admin_sessions SET expires_at = (UTC_TIMESTAMP() - INTERVAL 1 MINUTE) WHERE user_id = ?', [old.user.id]);
    expect((await old.get('/pages')).status).toBe(401);
    expect(await queryOne('SELECT id FROM admin_sessions WHERE user_id = ?', [old.user.id])).toBeNull();
  });

  it('refresh rotates the session token and the CSRF token', async () => {
    const app = await getApp();
    const user = await createUser('editor');
    const login = await request(app).post('/api/admin/auth/login').send({ email: user.email, password: PASSWORD });
    const oldCookie = login.headers['set-cookie'][0].split(';')[0];
    const refreshed = await request(app).post('/api/admin/auth/refresh').set('Cookie', oldCookie).set('X-CSRF-Token', login.body.data.csrfToken);
    expect(refreshed.status).toBe(200);
    const newCookie = refreshed.headers['set-cookie'][0].split(';')[0];
    expect(newCookie).not.toBe(oldCookie);
    expect(refreshed.body.data.csrfToken).not.toBe(login.body.data.csrfToken);
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', oldCookie)).status).toBe(401);
    expect((await request(app).get('/api/admin/auth/me').set('Cookie', newCookie)).status).toBe(200);
  });

  it('change-password verifies the current password, enforces strength and signs out other sessions', async () => {
    const user = await createUser('editor');
    const a = await signIn('editor', { user });
    const b = await signIn('editor', { user });
    expect((await a.post('/auth/change-password').send({ currentPassword: 'nope-nope-nope-1', newPassword: 'Another-Long-Passphrase-7' })).status).toBe(422);
    expect((await a.post('/auth/change-password').send({ currentPassword: PASSWORD, newPassword: 'short' })).status).toBe(422);
    const ok = await a.post('/auth/change-password').send({ currentPassword: PASSWORD, newPassword: 'Another-Long-Passphrase-7' });
    expect(ok.status).toBe(200);
    expect((await b.get('/auth/me')).status).toBe(401);
    const app = await getApp();
    expect((await request(app).post('/api/admin/auth/login').send({ email: user.email, password: PASSWORD })).status).toBe(401);
    expect((await request(app).post('/api/admin/auth/login').send({ email: user.email, password: 'Another-Long-Passphrase-7' })).status).toBe(200);
  });
});

describe('user management', () => {
  it('invites a user with a single-use link; the invitee sets a password and signs in', async () => {
    const app = await getApp();
    const root = await signIn('super_admin');
    const email = `invitee-${Date.now()}@example.test`;
    const invite = await root.post('/users').send({ email, name: 'New Editor', role: 'editor' });
    expect(invite.status).toBe(201);
    expect(invite.body.data.emailSent).toBe(false);
    const token = new URL(invite.body.data.setupUrl).searchParams.get('token');
    expect(token).toMatch(/^[a-f0-9]{64}$/);
    // Cannot sign in before a password exists.
    expect((await request(app).post('/api/admin/auth/login').send({ email, password: PASSWORD })).status).toBe(401);
    expect((await request(app).get(`/api/admin/auth/token/${token}`)).body.data).toMatchObject({ email, purpose: 'invite' });
    expect((await request(app).post('/api/admin/auth/set-password').send({ token, password: 'weak' })).status).toBe(422);
    expect((await request(app).post('/api/admin/auth/set-password').send({ token, password: PASSWORD })).status).toBe(200);
    // Single use.
    expect((await request(app).post('/api/admin/auth/set-password').send({ token, password: PASSWORD })).status).toBe(404);
    expect((await request(app).get(`/api/admin/auth/token/${token}`)).status).toBe(404);
    expect((await request(app).post('/api/admin/auth/login').send({ email, password: PASSWORD })).status).toBe(200);
    expect((await root.post('/users').send({ email, name: 'Dup', role: 'editor' })).status).toBe(409);
  });

  it('role changes and deactivation take effect immediately', async () => {
    const root = await signIn('super_admin');
    const editor = await signIn('editor');
    expect((await editor.get('/pages')).status).toBe(200);
    expect((await root.patch(`/users/${editor.user.id}`).send({ role: 'leads_manager' })).status).toBe(200);
    expect((await editor.get('/pages')).status).toBe(401); // old session revoked
    const again = await signIn('leads_manager', { user: editor.user });
    expect((await again.get('/pages')).status).toBe(403);
    expect((await again.get('/quotes')).status).toBe(200);
    expect((await root.patch(`/users/${editor.user.id}`).send({ active: false })).status).toBe(200);
    expect((await again.get('/quotes')).status).toBe(401);
    const app = await getApp();
    expect((await request(app).post('/api/admin/auth/login').send({ email: editor.user.email, password: PASSWORD })).status).toBe(401);
  });

  it('protects the last super admin and self-demotion', async () => {
    const root = await signIn('super_admin');
    expect((await root.patch(`/users/${root.user.id}`).send({ role: 'editor' })).status).toBe(409);
    expect((await root.patch(`/users/${root.user.id}`).send({ active: false })).status).toBe(409);
    expect((await root.del(`/users/${root.user.id}`)).status).toBe(409);
    // Make this user the only active super admin, then try to remove them via another (demoted) path.
    const others = await query("SELECT id FROM admin_users WHERE role = 'super_admin' AND active = 1 AND id <> ?", [root.user.id]);
    for (const o of others) await query('UPDATE admin_users SET active = 0 WHERE id = ?', [o.id]);
    const second = await createUser('super_admin');
    const secondSession = await signIn('super_admin', { user: second });
    expect((await secondSession.patch(`/users/${root.user.id}`).send({ active: false })).status).toBe(200);
    // Now `second` is the last one: nobody can deactivate them, including themselves.
    expect((await secondSession.patch(`/users/${second.id}`).send({ active: false })).status).toBe(409);
  });

  it('reset link signs the user out everywhere and is audit-logged without secrets', async () => {
    const root = await signIn('super_admin');
    const editor = await signIn('editor');
    const res = await root.post(`/users/${editor.user.id}/reset-password`);
    expect(res.status).toBe(200);
    expect((await editor.get('/auth/me')).status).toBe(401);
    const log = await root.get('/audit?resourceType=user&pageSize=200');
    const text = JSON.stringify(log.body.data);
    expect(text).toContain('user.reset_link');
    const token = new URL(res.body.data.setupUrl).searchParams.get('token');
    expect(text).not.toContain(token);
    expect(text).not.toMatch(/argon2/);
  });
});
