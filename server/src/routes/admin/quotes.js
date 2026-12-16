import { Router } from 'express';
import { z } from 'zod';
import { query, queryOne, withTransaction } from '../../db.js';
import { errors, idParam, ok, pageMeta, pagination, parse } from '../../lib/http.js';
import { audit, safeDiff } from '../../lib/audit.js';
import { toCsv } from '../../lib/csv.js';
import { multiline } from '../../lib/fields.js';
import { requirePermission } from '../../middleware/auth.js';
import { applyRetention } from '../../services/quotes.js';
import { QUOTE_STATUSES } from '../../../../shared/constants.js';
import { LEAD_TYPES } from '../../../../shared/leads.js';

// Sort options are an allowlist: user input selects a key, never SQL text.
const SORTS = { created: 'q.created_at', updated: 'q.updated_at', name: 'q.full_name', status: 'q.status', type: 'q.project_type' };

const parseExtra = (json) => {
  try {
    return json ? JSON.parse(json) : null;
  } catch {
    return null;
  }
};

const toQuote = (q) => ({
  id: Number(q.id),
  leadType: q.lead_type ?? 'quote',
  websiteUrl: q.website_url ?? null,
  extra: parseExtra(q.extra_json),
  fullName: q.full_name,
  email: q.email,
  phone: q.phone,
  projectType: q.project_type,
  budgetRange: q.budget_range,
  expectedLaunch: q.expected_launch,
  projectDetails: q.project_details,
  status: q.status,
  assignedTo: q.assigned_to === null ? null : Number(q.assigned_to),
  assigneeName: q.assignee_name || q.assignee_email || null,
  sourcePath: q.source_path,
  createdAt: q.created_at,
  updatedAt: q.updated_at,
  deletedAt: q.deleted_at,
});

function buildFilter(params) {
  const where = [];
  const values = [];
  if (params.deleted === 'only') where.push('q.deleted_at IS NOT NULL');
  else where.push('q.deleted_at IS NULL');
  if (QUOTE_STATUSES.includes(params.status)) {
    where.push('q.status = ?');
    values.push(params.status);
  } else if (params.status !== 'all' && params.deleted !== 'only') {
    // Default view hides spam; it is one click away via the status filter.
    where.push("q.status <> 'spam'");
  }
  if (LEAD_TYPES.includes(params.type)) {
    where.push('q.lead_type = ?');
    values.push(params.type);
  }
  if (params.assigned === 'none') where.push('q.assigned_to IS NULL');
  else if (/^\d+$/.test(String(params.assigned ?? ''))) {
    where.push('q.assigned_to = ?');
    values.push(Number(params.assigned));
  }
  const q = String(params.q ?? '')
    .trim()
    .slice(0, 100);
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    where.push('(q.full_name LIKE ? OR q.email LIKE ? OR q.project_type LIKE ? OR q.project_details LIKE ? OR q.phone LIKE ? OR q.website_url LIKE ?)');
    values.push(like, like, like, like, like, like);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(params.from ?? ''))) {
    where.push('q.created_at >= ?');
    values.push(`${params.from} 00:00:00`);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(params.to ?? ''))) {
    where.push('q.created_at < (? + INTERVAL 1 DAY)');
    values.push(`${params.to} 00:00:00`);
  }
  const sort = SORTS[params.sort] ?? SORTS.created;
  const dir = params.dir === 'asc' ? 'ASC' : 'DESC';
  return { whereSql: where.join(' AND '), values, orderSql: `${sort} ${dir}, q.id DESC` };
}

const SELECT = `SELECT q.*, u.name AS assignee_name, u.email AS assignee_email
                  FROM quote_requests q LEFT JOIN admin_users u ON u.id = q.assigned_to`;

export function adminQuotesRouter() {
  const router = Router();
  router.use(requirePermission('quotes:read'));

  router.get('/', async (req, res) => {
    const pg = pagination(req.query);
    const f = buildFilter(req.query);
    const total = Number((await queryOne(`SELECT COUNT(*) AS n FROM quote_requests q WHERE ${f.whereSql}`, f.values)).n);
    const rows = await query(`${SELECT} WHERE ${f.whereSql} ORDER BY ${f.orderSql} LIMIT ? OFFSET ?`, [...f.values, String(pg.pageSize), String(pg.offset)]);
    ok(res, rows.map(toQuote), pageMeta(pg, total));
  });

  router.get('/export.csv', requirePermission('quotes:export'), async (req, res) => {
    const f = buildFilter(req.query);
    const rows = await query(`${SELECT} WHERE ${f.whereSql} ORDER BY ${f.orderSql} LIMIT 5000`, f.values);
    const csv = toCsv(
      [
        'ID',
        'Received (UTC)',
        'Lead type',
        'Status',
        'Full name',
        'Email',
        'Phone',
        'Website',
        'Project type',
        'Budget range',
        'Expected launch',
        'Project details',
        'Assigned to',
      ],
      rows.map((q) => [
        q.id,
        q.created_at,
        q.lead_type,
        q.status,
        q.full_name,
        q.email,
        q.phone,
        q.website_url ?? '',
        q.project_type,
        q.budget_range,
        q.expected_launch,
        q.project_details,
        q.assignee_name || q.assignee_email || '',
      ]),
    );
    await audit(req, 'quote.export', 'quote', null, { rows: rows.length, filters: { status: req.query.status ?? null, q: req.query.q ? '[search]' : null } });
    res.set('Content-Type', 'text/csv; charset=utf-8');
    res.set('Content-Disposition', `attachment; filename="quote-requests-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send(csv);
  });

  router.get('/assignees', async (req, res) => {
    const rows = await query("SELECT id, name, email FROM admin_users WHERE active = 1 AND role IN ('super_admin','leads_manager') ORDER BY name, email");
    ok(
      res,
      rows.map((u) => ({ id: Number(u.id), label: u.name || u.email })),
    );
  });

  router.post('/retention/run', requirePermission('quotes:purge'), async (req, res) => {
    const result = await applyRetention();
    await audit(req, 'quote.retention_run', 'quote', null, { purgedDeleted: result.purgedDeleted, purgedOld: result.purgedOld });
    ok(res, result);
  });

  router.get('/:id', async (req, res) => {
    const id = idParam(req.params.id);
    const row = await queryOne(`${SELECT} WHERE q.id = ?`, [id]);
    if (!row) throw errors.notFound('Quote request not found.');
    const notes = await query(
      `SELECT n.id, n.body, n.created_at, u.name AS author_name, u.email AS author_email
         FROM quote_notes n LEFT JOIN admin_users u ON u.id = n.author_id WHERE n.quote_id = ? ORDER BY n.id`,
      [id],
    );
    ok(res, {
      ...toQuote(row),
      notes: notes.map((n) => ({ id: Number(n.id), body: n.body, createdAt: n.created_at, author: n.author_name || n.author_email || 'Former user' })),
    });
  });

  router.patch('/:id', requirePermission('quotes:write'), async (req, res) => {
    const id = idParam(req.params.id);
    const data = parse(z.object({ status: z.enum(QUOTE_STATUSES).optional(), assignedTo: z.number().int().positive().nullable().optional() }), req.body ?? {});
    await withTransaction(async (conn) => {
      const quote = await queryOne('SELECT id, status, assigned_to FROM quote_requests WHERE id = ? AND deleted_at IS NULL FOR UPDATE', [id], conn);
      if (!quote) throw errors.notFound('Quote request not found.');
      const next = {
        status: data.status ?? quote.status,
        assignedTo: data.assignedTo === undefined ? (quote.assigned_to === null ? null : Number(quote.assigned_to)) : data.assignedTo,
      };
      if (next.assignedTo !== null) {
        const assignee = await queryOne("SELECT id FROM admin_users WHERE id = ? AND active = 1 AND role IN ('super_admin','leads_manager')", [next.assignedTo], conn);
        if (!assignee) throw errors.invalid('Choose an active user who can manage quotes.');
      }
      await query('UPDATE quote_requests SET status = ?, assigned_to = ? WHERE id = ?', [next.status, next.assignedTo, id], conn);
      await audit(req, 'quote.update', 'quote', id, safeDiff({ status: quote.status, assignedTo: quote.assigned_to === null ? null : Number(quote.assigned_to) }, next), conn);
    });
    ok(res, toQuote(await queryOne(`${SELECT} WHERE q.id = ?`, [id])));
  });

  router.post('/:id/notes', requirePermission('quotes:write'), async (req, res) => {
    const id = idParam(req.params.id);
    const { body } = parse(z.object({ body: multiline(4000, { required: true, label: 'The note' }) }), req.body ?? {});
    if (!(await queryOne('SELECT id FROM quote_requests WHERE id = ? AND deleted_at IS NULL', [id]))) throw errors.notFound('Quote request not found.');
    const result = await query('INSERT INTO quote_notes (quote_id, author_id, body) VALUES (?,?,?)', [id, req.user.id, body]);
    // The note text itself is internal and is not copied into the audit log.
    await audit(req, 'quote.note_add', 'quote', id, { noteId: Number(result.insertId) });
    ok(res, { id: Number(result.insertId), body, createdAt: new Date().toISOString(), author: req.user.name || req.user.email }, null, 201);
  });

  // Soft delete by default (restorable until the retention job purges it). Permanent deletion is super_admin only.
  router.delete('/:id', requirePermission('quotes:delete'), async (req, res) => {
    const id = idParam(req.params.id);
    const quote = await queryOne('SELECT id, deleted_at FROM quote_requests WHERE id = ?', [id]);
    if (!quote) throw errors.notFound('Quote request not found.');
    if (req.query.permanent === '1') {
      if (req.user.role !== 'super_admin') throw errors.forbidden('Only a super admin can permanently delete a quote request.');
      await query('DELETE FROM quote_requests WHERE id = ?', [id]);
      await audit(req, 'quote.purge', 'quote', id);
      return ok(res, { deleted: true, permanent: true });
    }
    await query('UPDATE quote_requests SET deleted_at = UTC_TIMESTAMP() WHERE id = ? AND deleted_at IS NULL', [id]);
    await audit(req, 'quote.delete', 'quote', id);
    return ok(res, { deleted: true, permanent: false });
  });

  router.post('/:id/restore', requirePermission('quotes:delete'), async (req, res) => {
    const id = idParam(req.params.id);
    const result = await query('UPDATE quote_requests SET deleted_at = NULL WHERE id = ? AND deleted_at IS NOT NULL', [id]);
    if (!result.affectedRows) throw errors.notFound('Quote request not found.');
    await audit(req, 'quote.restore', 'quote', id);
    ok(res, { restored: true });
  });

  return router;
}
