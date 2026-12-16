import { query } from '../db.js';
import { logger } from './logger.js';

const SECRET_KEY = /pass|secret|token|hash|csrf|cookie|authorization|smtp_pass|api_?key/i;

function redact(value, depth = 0) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return value.length > 300 ? `${value.slice(0, 300)}… (${value.length} chars)` : value;
  if (typeof value !== 'object') return value;
  if (depth > 4) return '[…]';
  if (Array.isArray(value)) return value.slice(0, 30).map((v) => redact(v, depth + 1));
  const out = {};
  for (const [k, v] of Object.entries(value)) out[k] = SECRET_KEY.test(k) ? '[redacted]' : redact(v, depth + 1);
  return out;
}

// Shallow, safe diff: which top-level fields changed, with truncated and redacted values.
export function safeDiff(before = {}, after = {}) {
  const changes = {};
  const keys = new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})]);
  for (const key of keys) {
    const a = before?.[key];
    const b = after?.[key];
    if (JSON.stringify(a) === JSON.stringify(b)) continue;
    changes[key] = SECRET_KEY.test(key) ? { changed: true } : { from: redact(a), to: redact(b) };
  }
  return changes;
}

export async function audit(req, action, resourceType, resourceId = null, detail = null, conn = null) {
  try {
    await query(
      'INSERT INTO audit_events (actor_id, actor_email, action, resource_type, resource_id, detail_json, ip) VALUES (?,?,?,?,?,?,?)',
      [
        req?.user?.id ?? null,
        req?.user?.email ?? null,
        action,
        resourceType,
        resourceId === null || resourceId === undefined ? null : String(resourceId),
        detail ? JSON.stringify(redact(detail)) : null,
        req?.ip ?? null,
      ],
      conn,
    );
  } catch (err) {
    // Inside a transaction an audit failure must abort the change; outside it is logged.
    if (conn) throw err;
    logger.error('audit_write_failed', { action, resourceType, message: err.message });
  }
}
