import { Router } from 'express';
import { config } from '../config.js';
import { query, queryOne } from '../db.js';
import { errors, ok, parse } from '../lib/http.js';
import { hashIp, sha256 } from '../lib/security.js';
import { sendMail } from '../lib/mailer.js';
import { logger } from '../lib/logger.js';
import { getAllSettings } from '../services/settings.js';
import { AuditError, checkWebsite } from '../services/auditor.js';
import { makeQuoteSchema } from '../../../shared/quote.js';
import { LEAD_TYPE_LABELS, makeAuditSchema, makeConsultationSchema } from '../../../shared/leads.js';

const MIN_FILL_MS = 2000;
const DEDUPE_MINUTES = 10;

// Stores one lead (quote, free audit or free consultation) with idempotency, de-duplication and
// spam screening, then notifies the admins. Public endpoints can only write; there is no public read.
async function saveLead(req, res, settings, lead) {
  const body = req.body;
  const rawKey = req.get('idempotency-key');
  if (rawKey !== undefined && !/^[A-Za-z0-9_-]{16,128}$/.test(rawKey)) throw errors.badRequest('Invalid Idempotency-Key header.');
  const idempotencyKey = rawKey ? sha256(rawKey) : null;
  const contentHash = sha256(`${lead.type}\n${lead.email.toLowerCase()}\n${lead.details}`);

  if (idempotencyKey) {
    const existing = await queryOne('SELECT id FROM quote_requests WHERE idempotency_key = ?', [idempotencyKey]);
    if (existing) return ok(res, { received: true, duplicate: true }, null, 200);
  }
  const recent = await queryOne('SELECT id FROM quote_requests WHERE content_hash = ? AND created_at > (UTC_TIMESTAMP() - INTERVAL ? MINUTE) LIMIT 1', [
    contentHash,
    String(DEDUPE_MINUTES),
  ]);
  if (recent) return ok(res, { received: true, duplicate: true }, null, 200);

  // Anti-spam: hidden honeypot field and a minimum fill time. Suspect entries are stored as "spam"
  // (visible to leads managers for review) and never trigger notifications.
  const honeypot = typeof body.website === 'string' && body.website.trim() !== '';
  const elapsed = Number(body.elapsedMs);
  const tooFast = Number.isFinite(elapsed) && elapsed >= 0 && elapsed < MIN_FILL_MS;
  const status = honeypot || tooFast ? 'spam' : 'new';
  const sourcePath = typeof body.sourcePath === 'string' && /^\/[A-Za-z0-9/_-]{0,180}$/.test(body.sourcePath) ? body.sourcePath : '';

  try {
    await query(
      `INSERT INTO quote_requests
         (lead_type, full_name, email, phone, website_url, project_type, budget_range, expected_launch, project_details, extra_json,
          status, idempotency_key, content_hash, source_path, ip_hash, user_agent)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        lead.type,
        lead.fullName,
        lead.email,
        lead.phone ?? null,
        lead.websiteUrl ?? null,
        lead.projectType,
        lead.budgetRange ?? null,
        lead.expectedLaunch ?? null,
        lead.details,
        lead.extra ? JSON.stringify(lead.extra) : null,
        status,
        idempotencyKey,
        contentHash,
        sourcePath,
        hashIp(req.ip),
        String(req.get('user-agent') ?? '').slice(0, 255),
      ],
    );
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return ok(res, { received: true, duplicate: true }, null, 200);
    throw err;
  }

  if (status === 'new' && settings.notifications.quoteEmailEnabled && settings.notifications.recipients.length) {
    // Deliberately minimal: no enquiry content is sent by email; the details stay in the admin area.
    const label = LEAD_TYPE_LABELS[lead.type];
    sendMail({
      to: settings.notifications.recipients,
      subject: `New ${label.toLowerCase()} — ${lead.projectType}`,
      text: `A new ${label.toLowerCase()} was received from ${lead.fullName}.\n\nTopic: ${lead.projectType}\n\nSign in to review it: ${settings.seo.baseUrl || config.baseUrl}/admin/quotes?type=${lead.type}\n`,
    }).catch((err) => logger.error('quote_notification_failed', { message: err.message }));
  }

  return ok(res, { received: true, duplicate: false }, null, 201);
}

async function openSettings() {
  const settings = await getAllSettings();
  if (settings.maintenance.enabled) throw errors.conflict('Enquiries are temporarily unavailable. Please try again later.');
  // Visitors can pick any published service (several at once) in the quote and consultation forms.
  const serviceChoices = (await query("SELECT title FROM services WHERE status = 'published'")).map((r) => r.title);
  return { ...settings, quoteForm: { ...settings.quoteForm, serviceChoices }, leads: { ...settings.leads, serviceChoices } };
}
const bodyOf = (req) => {
  req.body = req.body && typeof req.body === 'object' ? req.body : {};
  return req.body;
};

// Optional summary of the visitor's instant check, attached to an audit request.
function auditSummary(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const score = Number(raw.score);
  if (!Number.isInteger(score) || score < 0 || score > 100) return null;
  const failed = Array.isArray(raw.failed)
    ? raw.failed
        .filter((x) => typeof x === 'string')
        .slice(0, 20)
        .map((x) => x.slice(0, 60))
    : [];
  return { score, failed };
}

export function quotesRouter({ limiter, siteCheckLimiter }) {
  const router = Router();

  router.post('/quotes', limiter, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const body = bodyOf(req);
    const settings = await openSettings();
    const data = parse(makeQuoteSchema(settings.quoteForm), body);
    return saveLead(req, res, settings, { type: 'quote', ...data, details: data.projectDetails });
  });

  router.post('/leads/audit', limiter, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const body = bodyOf(req);
    const settings = await openSettings();
    const data = parse(makeAuditSchema(settings.leads), body);
    const check = auditSummary(body.check);
    return saveLead(req, res, settings, {
      type: 'audit',
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      websiteUrl: data.websiteUrl,
      projectType: 'Free website audit',
      details: [`Website: ${data.websiteUrl}`, `Main goal: ${data.goal}`, data.notes ? `Notes: ${data.notes}` : ''].filter(Boolean).join('\n'),
      extra: { goal: data.goal, notes: data.notes, instantCheck: check },
    });
  });

  router.post('/leads/consultation', limiter, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const body = bodyOf(req);
    const settings = await openSettings();
    const data = parse(makeConsultationSchema(settings.leads), body);
    const when = [data.preferredDate, data.timeWindow, data.timeZone].filter(Boolean).join(' · ');
    return saveLead(req, res, settings, {
      type: 'consultation',
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      projectType: data.topic,
      details: [`Topic: ${data.topic}`, `Preferred time: ${when}`, '', data.message].join('\n'),
      extra: { topic: data.topic, preferredDate: data.preferredDate, timeWindow: data.timeWindow, timeZone: data.timeZone },
    });
  });

  // Instant website check. Read-only for the visitor's site; nothing is stored.
  router.post('/site-check', siteCheckLimiter, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const body = bodyOf(req);
    if ((await getAllSettings()).maintenance.enabled) throw errors.conflict('The website check is temporarily unavailable.');
    try {
      return ok(res, await checkWebsite(String(body.url ?? '').slice(0, 1024)));
    } catch (err) {
      if (err instanceof AuditError) throw errors.invalid(err.message);
      logger.error('site_check_failed', { message: err.message });
      throw errors.invalid('The website could not be checked right now. Please try again.');
    }
  });

  return router;
}
