import { Router } from 'express';
import { z } from 'zod';
import { config } from '../../config.js';
import { query, queryOne, withTransaction } from '../../db.js';
import { ApiError, errors, ok, parse } from '../../lib/http.js';
import { audit } from '../../lib/audit.js';
import { burnPasswordTime, hashPassword, passwordProblems, sha256, verifyPassword } from '../../lib/security.js';
import { clearSessionCookie, createSession, destroySession, destroyUserSessions, requireAuth, requireCsrf, rotateSession } from '../../middleware/auth.js';
import { PERMISSIONS } from '../../../../shared/permissions.js';

const loginSchema = z.object({ email: z.string().trim().toLowerCase().email().max(255), password: z.string().min(1).max(200) });

const sessionInfo = (req, csrfToken) => ({
  user: req.user,
  csrfToken,
  permissions: Object.keys(PERMISSIONS).filter((p) => PERMISSIONS[p].includes(req.user.role)),
  session: {
    expiresAt: new Date(req.session.expiresAt).toISOString(),
    idleTimeoutMinutes: Math.round(config.session.idleMs / 60_000),
    refreshAfterMinutes: Math.round(config.session.rotateMs / 60_000),
  },
});

async function consumeTokenRow(token, conn = null) {
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return null;
  return queryOne(
    `SELECT t.id, t.user_id, t.purpose, u.email, u.name, u.active
       FROM password_tokens t JOIN admin_users u ON u.id = t.user_id
      WHERE t.token_hash = ? AND t.used_at IS NULL AND t.expires_at > UTC_TIMESTAMP()`,
    [sha256(token)],
    conn,
  );
}

export function authRouter({ limiters }) {
  const router = Router();

  router.post('/login', limiters.login, async (req, res) => {
    const parsed = loginSchema.safeParse(req.body ?? {});
    // Same generic answer for every failure mode: no hint whether the email exists.
    const invalid = () => new ApiError(401, 'invalid_credentials', 'The email or password is incorrect.');
    if (!parsed.success) throw invalid();
    const { email, password } = parsed.data;

    const user = await queryOne('SELECT * FROM admin_users WHERE email = ?', [email]);
    if (!user) {
      await burnPasswordTime(password);
      await audit(req, 'auth.login_failed', 'auth', null, { reason: 'unknown_user' });
      throw invalid();
    }
    if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
      await burnPasswordTime(password);
      await audit(req, 'auth.login_blocked', 'user', user.id, { reason: 'locked' });
      throw new ApiError(429, 'account_locked', 'Too many failed attempts. This account is temporarily locked; try again later.');
    }
    const valid = await verifyPassword(user.password_hash, password);
    if (!valid || !user.active) {
      if (!valid) {
        const attempts = user.failed_attempts + 1;
        if (attempts >= config.login.maxFailures) {
          await query('UPDATE admin_users SET failed_attempts = 0, locked_until = ? WHERE id = ?', [new Date(Date.now() + config.login.lockMs), user.id]);
          await audit(req, 'auth.account_locked', 'user', user.id, { minutes: Math.round(config.login.lockMs / 60_000) });
        } else {
          await query('UPDATE admin_users SET failed_attempts = ? WHERE id = ?', [attempts, user.id]);
        }
      }
      await audit(req, 'auth.login_failed', 'user', user.id, { reason: valid ? 'inactive' : 'bad_password' });
      throw invalid();
    }

    await query('UPDATE admin_users SET failed_attempts = 0, locked_until = NULL, last_login_at = UTC_TIMESTAMP() WHERE id = ?', [user.id]);
    await query('DELETE FROM admin_sessions WHERE expires_at <= UTC_TIMESTAMP()');
    // A fresh session (new token + new CSRF token) is always issued at login: no session fixation.
    const { csrfToken, expiresAt } = await createSession(res, req, user.id);
    req.user = { id: Number(user.id), email: user.email, name: user.name, role: user.role };
    req.session = { expiresAt };
    await audit(req, 'auth.login', 'user', user.id);
    ok(res, sessionInfo(req, csrfToken));
  });

  router.get('/me', requireAuth, (req, res) => ok(res, sessionInfo(req, req.session.csrfToken)));

  router.post('/logout', requireAuth, requireCsrf, async (req, res) => {
    await destroySession(req.session.id);
    clearSessionCookie(res);
    await audit(req, 'auth.logout', 'user', req.user.id);
    ok(res, { signedOut: true });
  });

  // Rotates the session token and CSRF token. The admin app calls this periodically while in use.
  router.post('/refresh', requireAuth, requireCsrf, async (req, res) => {
    const { csrfToken } = await rotateSession(res, req.session);
    ok(res, sessionInfo(req, csrfToken));
  });

  router.post('/change-password', requireAuth, requireCsrf, limiters.token, async (req, res) => {
    const { currentPassword, newPassword } = parse(z.object({ currentPassword: z.string().min(1).max(200), newPassword: z.string().max(400) }), req.body ?? {});
    const problems = passwordProblems(newPassword);
    if (problems.length) throw errors.invalid(problems[0], { fields: { newPassword: problems.join(' ') } });
    const user = await queryOne('SELECT password_hash FROM admin_users WHERE id = ?', [req.user.id]);
    if (!(await verifyPassword(user.password_hash, currentPassword))) {
      throw errors.invalid('Your current password is incorrect.', { fields: { currentPassword: 'Your current password is incorrect.' } });
    }
    const hash = await hashPassword(newPassword);
    await query('UPDATE admin_users SET password_hash = ?, password_changed_at = UTC_TIMESTAMP() WHERE id = ?', [hash, req.user.id]);
    await destroyUserSessions(req.user.id, req.session.id);
    const { csrfToken } = await rotateSession(res, req.session);
    await audit(req, 'auth.password_changed', 'user', req.user.id);
    ok(res, sessionInfo(req, csrfToken));
  });

  // Invitation / reset links. The token is single-use, hashed at rest and expires.
  router.get('/token/:token', limiters.token, async (req, res) => {
    const row = await consumeTokenRow(req.params.token);
    if (!row || !row.active) throw errors.notFound('This link is invalid or has expired. Ask an administrator for a new one.');
    ok(res, { email: row.email, name: row.name, purpose: row.purpose });
  });

  router.post('/set-password', limiters.token, async (req, res) => {
    const { token, password } = parse(z.object({ token: z.string().max(200), password: z.string().max(400) }), req.body ?? {});
    const problems = passwordProblems(password);
    if (problems.length) throw errors.invalid(problems[0], { fields: { password: problems.join(' ') } });
    const hash = await hashPassword(password);
    const userId = await withTransaction(async (conn) => {
      const row = await consumeTokenRow(token, conn);
      if (!row || !row.active) throw errors.notFound('This link is invalid or has expired. Ask an administrator for a new one.');
      const used = await query('UPDATE password_tokens SET used_at = UTC_TIMESTAMP() WHERE id = ? AND used_at IS NULL', [row.id], conn);
      if (used.affectedRows !== 1) throw errors.notFound('This link has already been used.');
      await query(
        'UPDATE admin_users SET password_hash = ?, password_changed_at = UTC_TIMESTAMP(), failed_attempts = 0, locked_until = NULL WHERE id = ?',
        [hash, row.user_id],
        conn,
      );
      await query('UPDATE password_tokens SET used_at = UTC_TIMESTAMP() WHERE user_id = ? AND used_at IS NULL', [row.user_id], conn);
      await destroyUserSessions(row.user_id, null, conn);
      await audit({ ip: req.ip, user: { id: row.user_id, email: row.email } }, 'auth.password_set', 'user', row.user_id, { purpose: row.purpose }, conn);
      return row.user_id;
    });
    ok(res, { passwordSet: true, userId: Number(userId) });
  });

  return router;
}
