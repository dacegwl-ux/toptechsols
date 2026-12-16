import { Router } from 'express';
import { z } from 'zod';
import { query, queryOne } from '../../db.js';
import { errors, idParam, ok, parse } from '../../lib/http.js';
import { audit, safeDiff } from '../../lib/audit.js';
import { cache } from '../../lib/cache.js';
import { line, mediaIdField, pageSlugField } from '../../lib/fields.js';
import { requirePermission } from '../../middleware/auth.js';
import { assertMediaExists } from '../../services/media.js';
import { buildPreview, createPage, deletePage, getPageForAdmin, listPages, listRevisions, publishPage, rollbackPage, saveDraft, unpublishPage, scheduleArticles } from '../../services/content.js';
import { SECTION_TYPES, emptySectionData } from '../../../../shared/sections.js';

const draftSchema = z.object({ title: line(255, { required: true, label: 'The page title' }), content: z.object({ sections: z.array(z.any()) }) });

const metaSchema = z.object({
  metaTitle: line(110),
  metaDescription: line(320),
  canonicalUrl: z.union([
    z.literal(''),
    z
      .string()
      .url('Enter a full URL starting with https://')
      .max(1024)
      .refine((v) => /^https?:\/\//i.test(v), 'Enter a full URL starting with https://'),
  ]),
  noindex: z.boolean(),
  ogMediaId: mediaIdField(),
  category: line(60).default(''),
});

async function loadDraft(id) {
  const page = await getPageForAdmin(id);
  // Strip resolved media objects: only references are stored.
  const strip = (v) => {
    if (Array.isArray(v)) return v.map(strip);
    if (v && typeof v === 'object') {
      const out = {};
      for (const [k, val] of Object.entries(v)) if (k !== 'media') out[k] = strip(val);
      return out;
    }
    return v;
  };
  return { page, sections: strip(page.content.sections) };
}

// Pages, sections (blocks), revisions, preview, publish and rollback.
export function contentRouter() {
  const pages = Router();
  pages.use(requirePermission('content:read'));
  const write = requirePermission('content:write');
  const publish = requirePermission('content:publish');

  pages.get('/', async (req, res) => ok(res, await listPages()));

  pages.post('/', write, async (req, res) => {
    const data = parse(z.object({ slug: pageSlugField(), title: line(255, { required: true, label: 'The page title' }) }), req.body ?? {});
    if (await queryOne('SELECT id FROM pages WHERE slug = ?', [data.slug])) {
      throw errors.conflict('A page with that address already exists.', { fields: { slug: 'This address is already in use.' } });
    }
    const id = await createPage(req, data);
    ok(res, await getPageForAdmin(id), null, 201);
  });

  pages.post('/articles/schedule', publish, async (req,res) => {
    const {firstId,days} = parse(z.object({firstId:z.number().int().positive().nullable().default(null),days:z.number().int().min(1).max(90).default(2)}),req.body ?? {});
    ok(res, await scheduleArticles(req,firstId,days));
  });

  pages.get('/:id', async (req, res) => ok(res, await getPageForAdmin(idParam(req.params.id))));

  pages.put('/:id', write, async (req, res) => {
    const id = idParam(req.params.id);
    await saveDraft(req, id, parse(draftSchema, req.body ?? {}));
    ok(res, await getPageForAdmin(id));
  });

  // SEO metadata applies immediately (it is not part of the draft/publish cycle) and is audit-logged.
  pages.patch('/:id/meta', requirePermission('seo:write'), async (req, res) => {
    const id = idParam(req.params.id);
    const data = parse(metaSchema, req.body ?? {});
    const before = await queryOne('SELECT meta_title, meta_description, canonical_url, noindex, og_media_id, category FROM pages WHERE id = ?', [id]);
    if (!before) throw errors.notFound('Page not found.');
    if (data.ogMediaId) await assertMediaExists([data.ogMediaId]);
    const metaChanged=before.meta_title!==data.metaTitle || before.meta_description!==data.metaDescription || before.canonical_url!==data.canonicalUrl || Boolean(before.noindex)!==data.noindex || Number(before.og_media_id||0)!==Number(data.ogMediaId||0) || before.category!==data.category;
    await query('UPDATE pages SET meta_title = ?, meta_description = ?, canonical_url = ?, noindex = ?, og_media_id = ?, category = ?, seo_updated_at = IF(?, UTC_TIMESTAMP(), seo_updated_at) WHERE id = ?', [
      data.metaTitle,
      data.metaDescription,
      data.canonicalUrl,
      data.noindex ? 1 : 0,
      data.ogMediaId,
      data.category,
      metaChanged?1:0,
      id,
    ]);
    await audit(
      req,
      'page.meta_update',
      'page',
      id,
      safeDiff(
        {
          metaTitle: before.meta_title,
          metaDescription: before.meta_description,
          canonicalUrl: before.canonical_url,
          noindex: Boolean(before.noindex),
          ogMediaId: before.og_media_id,
          category: before.category,
        },
        data,
      ),
    );
    cache.invalidate();
    ok(res, await getPageForAdmin(id));
  });

  pages.post('/:id/unpublish', publish, async (req, res) => {
    const id = idParam(req.params.id);
    await unpublishPage(req, id);
    ok(res, await getPageForAdmin(id));
  });

  pages.delete('/:id', write, async (req, res) => {
    await deletePage(req, idParam(req.params.id));
    ok(res, { deleted: true });
  });

  pages.get('/:id/revisions', async (req, res) => ok(res, await listRevisions(idParam(req.params.id))));

  pages.get('/:id/revisions/:revisionId', async (req, res) => {
    const row = await queryOne('SELECT id, title, kind, note, content_json, created_at FROM content_revisions WHERE id = ? AND page_id = ?', [
      idParam(req.params.revisionId),
      idParam(req.params.id),
    ]);
    if (!row) throw errors.notFound('Revision not found.');
    ok(res, { id: Number(row.id), title: row.title, kind: row.kind, note: row.note, createdAt: row.created_at, content: JSON.parse(row.content_json) });
  });

  /* Section-level operations on a page draft (/api/admin/pages/:id/sections...). */
  pages.get('/:id/sections', async (req, res) => ok(res, (await loadDraft(idParam(req.params.id))).sections));

  pages.post('/:id/sections', write, async (req, res) => {
    const id = idParam(req.params.id);
    const data = parse(
      z.object({ type: z.string().refine((t) => Boolean(SECTION_TYPES[t]), 'Unknown section type.'), id: z.string().max(40), position: z.number().int().min(0).optional() }),
      req.body ?? {},
    );
    const { page, sections } = await loadDraft(id);
    const section = { id: data.id, type: data.type, visible: true, data: emptySectionData(data.type) };
    sections.splice(data.position ?? sections.length, 0, section);
    await saveDraft(req, id, { title: page.title, content: { sections } });
    ok(res, (await loadDraft(id)).sections, null, 201);
  });

  pages.patch('/:id/sections/:sectionId', write, async (req, res) => {
    const id = idParam(req.params.id);
    const data = parse(z.object({ visible: z.boolean().optional(), data: z.record(z.string(), z.any()).optional() }), req.body ?? {});
    const { page, sections } = await loadDraft(id);
    const section = sections.find((s) => s.id === req.params.sectionId);
    if (!section) throw errors.notFound('Section not found.');
    if (data.visible !== undefined) section.visible = data.visible;
    if (data.data) section.data = { ...section.data, ...data.data };
    await saveDraft(req, id, { title: page.title, content: { sections } });
    ok(res, (await loadDraft(id)).sections);
  });

  pages.delete('/:id/sections/:sectionId', write, async (req, res) => {
    const id = idParam(req.params.id);
    const { page, sections } = await loadDraft(id);
    const next = sections.filter((s) => s.id !== req.params.sectionId);
    if (next.length === sections.length) throw errors.notFound('Section not found.');
    await saveDraft(req, id, { title: page.title, content: { sections: next } });
    ok(res, (await loadDraft(id)).sections);
  });

  pages.post('/:id/sections/reorder', write, async (req, res) => {
    const id = idParam(req.params.id);
    const { ids } = parse(z.object({ ids: z.array(z.string().max(40)).max(40) }), req.body ?? {});
    const { page, sections } = await loadDraft(id);
    if (ids.length !== sections.length || !sections.every((s) => ids.includes(s.id))) throw errors.invalid('The new order must list every section exactly once.');
    const next = ids.map((sid) => sections.find((s) => s.id === sid));
    await saveDraft(req, id, { title: page.title, content: { sections: next } });
    ok(res, (await loadDraft(id)).sections);
  });

  /* Catalogue of section types (GET /api/admin/sections). */
  const sections = Router();
  sections.get('/', requirePermission('content:read'), (req, res) =>
    ok(
      res,
      Object.entries(SECTION_TYPES).map(([type, def]) => ({ type, label: def.label, description: def.description, fields: def.fields })),
    ),
  );

  /* Preview / publish / rollback (/api/admin/content/:id/...). */
  const content = Router();

  content.post('/:id/preview', requirePermission('content:read'), async (req, res) => {
    const body = req.body ?? {};
    const override = body.content ? parse(draftSchema.partial({ title: true }), body) : null;
    ok(res, await buildPreview(idParam(req.params.id), override?.content ?? null, override?.title ?? null));
  });

  content.post('/:id/publish', publish, async (req, res) => {
    const id = idParam(req.params.id);
    const { note } = parse(z.object({ note: line(255).optional() }), req.body ?? {});
    const revisionId = await publishPage(req, id, note ?? '');
    ok(res, { revisionId, page: await getPageForAdmin(id) });
  });

  content.post('/:id/schedule', publish, async (req,res) => {
    const id = idParam(req.params.id);
    const {scheduledAt} = parse(z.object({scheduledAt:z.string().datetime({offset:true})}),req.body ?? {});
    await publishPage(req,id,'Scheduled from admin',scheduledAt);
    ok(res, await getPageForAdmin(id));
  });

  content.post('/:id/rollback', publish, async (req, res) => {
    const id = idParam(req.params.id);
    const data = parse(z.object({ revisionId: z.number().int().positive(), target: z.enum(['published', 'draft']).default('published') }), req.body ?? {});
    const result = await rollbackPage(req, id, data.revisionId, data.target);
    ok(res, { ...result, page: await getPageForAdmin(id) });
  });

  return { pages, sections, content };
}
