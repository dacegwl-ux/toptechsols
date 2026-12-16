import { config, allowedOrigins } from '../config.js';
import { query, queryOne } from '../db.js';
import { errors } from '../lib/http.js';
import { randomToken, sha256, safeEqual } from '../lib/security.js';
import { can } from '../../../shared/permissions.js';

// Session design
//  - Opaque random token in an HttpOnly, SameSite=Strict cookie scoped to /api/admin.
//  - Only the SHA-256 of the token is stored in MariaDB.
//  - Idle timeout (sliding) + absolute lifetime + rotation via /auth/refresh.
//  - CSRF: synchroniser token bound to the session, sent in X-CSRF-Token on every mutation,
//    plus an Origin allowlist check.

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (!k || k in out) continue;
    try {
      out[k] = decodeURIComponent(part.slice(i + 1).trim());
    } catch {
      /* ignore malformed cookie */
    }
  }
  return out;
}

export function setSessionCookie(res, token, maxAgeMs) {
  res.cookie(config.session.cookieName, token, {
    httpOnly: true,
    secure: config.session.secureCookie,
    sameSite: 'strict',
    path: '/api/admin',
    maxAge: maxAgeMs,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(config.session.cookieName, {
    httpOnly: true,
    secure: config.session.secureCookie,
    sameSite: 'strict',
    path: '/api/admin',
  });
}

export async function createSession(res, req, userId) {
  const token = randomToken(32);
  const csrf = randomToken(32);
  const now = new Date();
  const expires = new Date(now.getTime() + config.session.absoluteMs);
  await query('INSERT INTO admin_sessions (user_id, token_hash, csrf_token, ip, user_agent, created_at, last_seen_at, rotated_at, expires_at) VALUES (?,?,?,?,?,?,?,?,?)', [
    userId,
    sha256(token),
    csrf,
    req.ip ?? null,
    String(req.get('user-agent') ?? '').slice(0, 255),
    now,
    now,
    now,
    expires,
  ]);
  setSessionCookie(res, token, config.session.absoluteMs);
  return { csrfToken: csrf, expiresAt: expires };
}

export async function rotateSession(res, session) {
  const token = randomToken(32);
  const csrf = randomToken(32);
  const now = new Date();
  await query('UPDATE admin_sessions SET token_hash = ?, csrf_token = ?, rotated_at = ?, last_seen_at = ? WHERE id = ?', [sha256(token), csrf, now, now, session.id]);
  setSessionCookie(res, token, Math.max(1000, new Date(session.expiresAt).getTime() - now.getTime()));
  return { csrfToken: csrf };
}

export async function destroySession(sessionId) {
  await query('DELETE FROM admin_sessions WHERE id = ?', [sessionId]);
}

export async function destroyUserSessions(userId, exceptSessionId = null, conn = null) {
  if (exceptSessionId) await query('DELETE FROM admin_sessions WHERE user_id = ? AND id <> ?', [userId, exceptSessionId], conn);
  else await query('DELETE FROM admin_sessions WHERE user_id = ?', [userId], conn);
}

// Attaches req.user / req.session when a valid session cookie is present.
export async function loadSession(req, res, next) {
  req.user = null;
  req.session = null;
  const token = parseCookies(req.headers.cookie)[config.session.cookieName];
  if (!token || token.length !== 64) return next();
  const row = await queryOne(
    `SELECT s.id AS session_id, s.csrf_token, s.last_seen_at, s.expires_at, s.rotated_at,
            u.id, u.email, u.name, u.role, u.active
       FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id
      WHERE s.token_hash = ?`,
    [sha256(token)],
  );
  if (!row) return next();
  const now = Date.now();
  const expired = new Date(row.expires_at).getTime() <= now || now - new Date(row.last_seen_at).getTime() > config.session.idleMs;
  if (expired || !row.active) {
    await destroySession(row.session_id);
    clearSessionCookie(res);
    return next();
  }
  if (now - new Date(row.last_seen_at).getTime() > 60_000) {
    await query('UPDATE admin_sessions SET last_seen_at = ? WHERE id = ?', [new Date(now), row.session_id]);
  }
  req.user = { id: Number(row.id), email: row.email, name: row.name, role: row.role };
  req.session = { id: Number(row.session_id), csrfToken: row.csrf_token, expiresAt: row.expires_at, rotatedAt: row.rotated_at };
  return next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return next(errors.unauthenticated());
  return next();
}

// RBAC gate: one or more permissions from shared/permissions.js (any match passes).
export function requirePermission(...permissions) {
  return (req, res, next) => {
    if (!req.user) return next(errors.unauthenticated());
    if (!permissions.some((p) => can(req.user.role, p))) return next(errors.forbidden());
    return next();
  };
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Rejects cross-site state-changing requests before any handler runs.
export function requireTrustedOrigin(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const origin = req.get('origin');
  if (origin) {
    const self = `${req.protocol}://${req.get('host')}`;
    if (origin !== self && !allowedOrigins.has(origin.replace(/\/+$/, ''))) return next(errors.forbidden('Cross-site requests are not allowed.'));
  }
  return next();
}

export function requireCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  if (!req.session) return next(errors.unauthenticated());
  const sent = req.get('x-csrf-token');
  if (!sent || !safeEqual(sent, req.session.csrfToken)) {
    return next(errors.forbidden('Your session security token is missing or out of date. Refresh the page and try again.'));
  }
  return next();
}

export function noStore(req, res, next) {
  res.set('Cache-Control', 'no-store');
  res.set('X-Robots-Tag', 'noindex, nofollow');
  next();
}
