import { Router } from 'express';
import { z } from 'zod';
import { config } from '../../config.js';
import { query, queryOne, withTransaction } from '../../db.js';
import { errors, idParam, ok, parse } from '../../lib/http.js';
import { audit, safeDiff } from '../../lib/audit.js';
import { line } from '../../lib/fields.js';
import { mailEnabled, sendMail } from '../../lib/mailer.js';
import { randomToken, sha256, UNUSABLE_PASSWORD } from '../../lib/security.js';
import { destroyUserSessions, requirePermission } from '../../middleware/auth.js';
import { getSetting } from '../../services/settings.js';
import { ROLES } from '../../../../shared/constants.js';

const INVITE_HOURS = 72;
const RESET_HOURS = 2;

const toUser = (u) => ({
  id: Number(u.id),
  email: u.email,
  name: u.name,
  role: u.role,
  active: Boolean(u.active),
  hasPassword: u.password_hash !== UNUSABLE_PASSWORD,
  locked: Boolean(u.locked_until && new Date(u.locked_until).getTime() > Date.now()),
  lastLoginAt: u.last_login_at,
  createdAt: u.created_at,
});

async function issueToken(conn, userId, purpose, createdBy) {
  const token = randomToken(32);
  const hours = purpose === 'invite' ? INVITE_HOURS : RESET_HOURS;
  await query('UPDATE password_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL', [userId], conn);
  await query(
    'INSERT INTO password_tokens (user_id, token_hash, purpose, expires_at, created_by) VALUES (?,?,?,?,?)',
    [userId, sha256(token), purpose, new Date(Date.now() + hours * 3_600_000), createdBy],
    conn,
  );
  return { token, hours };
}

async function setupLink(token) {
  const base = (await getSetting('seo')).baseUrl || config.baseUrl;
  return `${base}/admin/set-password?token=${token}`;
}

async function assertSuperAdminRemains(conn, excludingUserId) {
  const row = await queryOne("SELECT COUNT(*) AS n FROM admin_users WHERE role = 'super_admin' AND active = 1 AND id <> ?", [excludingUserId], conn);
  if (Number(row.n) < 1) throw errors.conflict('At least one active super admin must remain.');
}

// User management: super_admin only (enforced by the router-level permission gate).
export function usersRouter() {
  const router = Router();
  router.use(requirePermission('users:manage'));

  router.get('/', async (req, res) => {
    const rows = await query('SELECT * FROM admin_users ORDER BY active DESC, id');
    ok(res, rows.map(toUser));
  });

  router.post('/', async (req, res) => {
    const data = parse(z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email address.').max(255), name: line(150), role: z.enum(ROLES) }), req.body ?? {});
    if (await queryOne('SELECT id FROM admin_users WHERE email = ?', [data.email])) {
      throw errors.conflict('A user with that email address already exists.', { fields: { email: 'This email address is already in use.' } });
    }
    const { id, token, hours } = await withTransaction(async (conn) => {
      const result = await query(
        'INSERT INTO admin_users (email, name, password_hash, role, active) VALUES (?,?,?,?,1)',
        [data.email, data.name, UNUSABLE_PASSWORD, data.role],
        conn,
      );
      const issued = await issueToken(conn, result.insertId, 'invite', req.user.id);
      await audit(req, 'user.invite', 'user', result.insertId, { email: data.email, role: data.role }, conn);
      return { id: Number(result.insertId), ...issued };
    });
    const link = await setupLink(token);
    const mail = mailEnabled()
      ? await sendMail({
          to: [data.email],
          subject: 'You have been invited to the website admin',
          text: `You have been invited to manage the website.\n\nSet your password within ${hours} hours:\n${link}\n`,
        })
      : { sent: false };
    // The link is returned once so it can be passed on securely when email is not configured.
    ok(res, { user: toUser(await queryOne('SELECT * FROM admin_users WHERE id = ?', [id])), setupUrl: link, expiresInHours: hours, emailSent: mail.sent }, null, 201);
  });

  router.patch('/:id', async (req, res) => {
    const id = idParam(req.params.id);
    const data = parse(z.object({ name: line(150).optional(), role: z.enum(ROLES).optional(), active: z.boolean().optional() }), req.body ?? {});
    await withTransaction(async (conn) => {
      const user = await queryOne('SELECT * FROM admin_users WHERE id = ? FOR UPDATE', [id], conn);
      if (!user) throw errors.notFound('User not found.');
      const next = { name: data.name ?? user.name, role: data.role ?? user.role, active: data.active ?? Boolean(user.active) };
      const losesSuper = user.role === 'super_admin' && Boolean(user.active) && (next.role !== 'super_admin' || !next.active);
      if (id === req.user.id && losesSuper) throw errors.conflict('You cannot remove your own super admin access.');
      if (losesSuper) await assertSuperAdminRemains(conn, id);
      await query('UPDATE admin_users SET name = ?, role = ?, active = ? WHERE id = ?', [next.name, next.role, next.active ? 1 : 0, id], conn);
      // A role or status change takes effect immediately: existing sessions are revoked.
      if (next.role !== user.role || next.active !== Boolean(user.active)) await destroyUserSessions(id, id === req.user.id ? req.session.id : null, conn);
      await audit(req, 'user.update', 'user', id, safeDiff({ name: user.name, role: user.role, active: Boolean(user.active) }, next), conn);
    });
    ok(res, toUser(await queryOne('SELECT * FROM admin_users WHERE id = ?', [id])));
  });

  router.post('/:id/reset-password', async (req, res) => {
    const id = idParam(req.params.id);
    const user = await queryOne('SELECT * FROM admin_users WHERE id = ?', [id]);
    if (!user) throw errors.notFound('User not found.');
    if (!user.active) throw errors.conflict('Activate the user before sending a reset link.');
    const purpose = user.password_hash === UNUSABLE_PASSWORD ? 'invite' : 'reset';
    const { token, hours } = await withTransaction(async (conn) => {
      const issued = await issueToken(conn, id, purpose, req.user.id);
      await query('UPDATE admin_users SET failed_attempts = 0, locked_until = NULL WHERE id = ?', [id], conn);
      if (id !== req.user.id) await destroyUserSessions(id, null, conn);
      await audit(req, 'user.reset_link', 'user', id, { purpose }, conn);
      return issued;
    });
    const link = await setupLink(token);
    const mail = mailEnabled()
      ? await sendMail({
          to: [user.email],
          subject: 'Set your website admin password',
          text: `Use this link within ${hours} hours to set your password:\n${link}\n\nIf you did not expect this, you can ignore this email.\n`,
        })
      : { sent: false };
    ok(res, { setupUrl: link, expiresInHours: hours, emailSent: mail.sent });
  });

  router.delete('/:id', async (req, res) => {
    const id = idParam(req.params.id);
    if (id === req.user.id) throw errors.conflict('You cannot delete your own account.');
    await withTransaction(async (conn) => {
      const user = await queryOne('SELECT * FROM admin_users WHERE id = ? FOR UPDATE', [id], conn);
      if (!user) throw errors.notFound('User not found.');
      if (user.role === 'super_admin' && user.active) await assertSuperAdminRemains(conn, id);
      await query('DELETE FROM admin_users WHERE id = ?', [id], conn);
      await audit(req, 'user.delete', 'user', id, { email: user.email, role: user.role }, conn);
    });
    ok(res, { deleted: true });
  });

  return router;
}
