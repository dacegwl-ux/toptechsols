import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { config } from '../../config.js';
import { query, queryOne } from '../../db.js';
import { errors, idParam, ok, pageMeta, pagination, parse } from '../../lib/http.js';
import { audit, safeDiff } from '../../lib/audit.js';
import { cache } from '../../lib/cache.js';
import { line } from '../../lib/fields.js';
import { requirePermission } from '../../middleware/auth.js';
import { createAsset, deleteAsset, findUsage, getMediaMap, replaceAsset, toAdmin } from '../../services/media.js';
import { placeSlotImage, slotCatalog } from '../../services/imageSlots.js';

// Files are held in memory only long enough to validate and re-encode them; nothing
// user-supplied is ever written to disk under a user-supplied name.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.uploads.maxBytes, files: 1, fields: 10, parts: 12 },
});

async function present(rows) {
  const map = await getMediaMap(rows.map((r) => r.id));
  return rows.map((r) => toAdmin(r, map.get(Number(r.id))));
}

export function mediaRouter({ limiter, bulkLimiter = limiter }) {
  const router = Router();
  router.use(requirePermission('media:read'));
  const write = requirePermission('media:write');

  router.get('/', async (req, res) => {
    const pg = pagination(req.query, { defaultSize: 24, maxSize: 100 });
    const where = [req.query.deleted === 'only' ? 'deleted_at IS NOT NULL' : 'deleted_at IS NULL'];
    const values = [];
    const q = String(req.query.q ?? '')
      .trim()
      .slice(0, 100);
    if (q) {
      const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
      where.push('(title LIKE ? OR alt_text LIKE ? OR original_filename LIKE ?)');
      values.push(like, like, like);
    }
    const total = Number((await queryOne(`SELECT COUNT(*) AS n FROM media_assets WHERE ${where.join(' AND ')}`, values)).n);
    const rows = await query(`SELECT * FROM media_assets WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ? OFFSET ?`, [...values, String(pg.pageSize), String(pg.offset)]);
    ok(res, await present(rows), pageMeta(pg, total));
  });

  // Bulk image upload: the list of image slots, and one call per file (the page sends them one by one).
  router.get('/slots', async (req, res) => {
    ok(res, await slotCatalog());
  });

  router.post('/slots/:key', write, requirePermission('content:publish'), bulkLimiter, upload.single('file'), async (req, res) => {
    if (!req.file) throw errors.invalid('Choose an image file to upload.');
    const key = String(req.params.key).slice(0, 120);
    ok(res, await placeSlotImage(req, key, req.file), null, 201);
  });

  router.get('/:id', async (req, res) => {
    const id = idParam(req.params.id);
    const row = await queryOne('SELECT * FROM media_assets WHERE id = ?', [id]);
    if (!row) throw errors.notFound('Media item not found.');
    ok(res, { ...(await present([row]))[0], usage: await findUsage(id) });
  });

  router.post('/', write, limiter, upload.single('file'), async (req, res) => {
    if (!req.file) throw errors.invalid('Choose an image file to upload.');
    const meta = parse(z.object({ altText: line(500).default(''), title: line(255).default('') }), req.body ?? {});
    const id = await createAsset(req.file.buffer, { originalName: req.file.originalname, title: meta.title, altText: meta.altText, userId: req.user.id });
    const row = await queryOne('SELECT * FROM media_assets WHERE id = ?', [id]);
    await audit(req, 'media.upload', 'media', id, {
      title: row.title,
      width: row.width_px,
      height: row.height_px,
      bytes: Number(row.bytes_size),
      sourceMime: row.source_mime_type,
    });
    ok(res, (await present([row]))[0], null, 201);
  });

  router.patch('/:id', write, async (req, res) => {
    const id = idParam(req.params.id);
    const data = parse(z.object({ altText: line(500), title: line(255, { required: true, label: 'The title' }) }), req.body ?? {});
    const before = await queryOne('SELECT title, alt_text FROM media_assets WHERE id = ?', [id]);
    if (!before) throw errors.notFound('Media item not found.');
    await query('UPDATE media_assets SET title = ?, alt_text = ? WHERE id = ?', [data.title, data.altText, id]);
    await audit(req, 'media.update', 'media', id, safeDiff({ title: before.title, altText: before.alt_text }, data));
    cache.invalidate();
    ok(res, (await present([await queryOne('SELECT * FROM media_assets WHERE id = ?', [id])]))[0]);
  });

  router.post('/:id/replace', write, limiter, upload.single('file'), async (req, res) => {
    const id = idParam(req.params.id);
    if (!req.file) throw errors.invalid('Choose an image file to upload.');
    await replaceAsset(id, req.file.buffer, { originalName: req.file.originalname });
    await audit(req, 'media.replace', 'media', id, { originalName: req.file.originalname.slice(0, 120) });
    cache.invalidate();
    ok(res, (await present([await queryOne('SELECT * FROM media_assets WHERE id = ?', [id])]))[0]);
  });

  router.post('/:id/restore', write, async (req, res) => {
    const id = idParam(req.params.id);
    const result = await query('UPDATE media_assets SET deleted_at = NULL WHERE id = ? AND deleted_at IS NOT NULL', [id]);
    if (!result.affectedRows) throw errors.notFound('Media item not found.');
    await audit(req, 'media.restore', 'media', id);
    ok(res, (await present([await queryOne('SELECT * FROM media_assets WHERE id = ?', [id])]))[0]);
  });

  router.delete('/:id', write, async (req, res) => {
    const id = idParam(req.params.id);
    const result = await deleteAsset(id);
    await audit(req, result.removed ? 'media.delete' : 'media.soft_delete', 'media', id, { usage: result.usage.map((u) => u.label) });
    cache.invalidate();
    ok(res, result);
  });

  return router;
}
