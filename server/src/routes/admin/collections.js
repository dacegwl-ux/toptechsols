import { editorialFields, editorialColumns, serviceEditorial, editorialFaqs } from '../../../../shared/serviceEditorial.js';
import { currencies, priceUnits, validPriceRange, serviceCardFields, solutionCardVisible } from '../../../../shared/serviceCards.js';
import { SERVICE_ALIASES, finalRedirect, parseRelatedPaths, validRelatedPath, sameOriginPath } from '../../../../shared/serviceArchitecture.js';
import { getSetting } from '../../services/settings.js';
import { Router } from 'express';
import { z } from 'zod';
import { query, queryOne, withTransaction } from '../../db.js';
import { errors, idParam, ok, parse } from '../../lib/http.js';
import { audit, safeDiff } from '../../lib/audit.js';
import { cache } from '../../lib/cache.js';
import { externalUrlField, iconField, line, linkField, mediaIdField, multiline, richText, slugField, sortField, statusField } from '../../lib/fields.js';
import { requirePermission } from '../../middleware/auth.js';
import { assertMediaExists, getMediaMap } from '../../services/media.js';
import { NAV_LOCATIONS, SOCIAL_PLATFORMS, TOOL_LOGO_KEYS } from '../../../../shared/constants.js';

// Generic CRUD + reorder for simple, ordered collections. Table and column names
// come from the definitions below (never from the request); values are always bound parameters.
function crudRouter(def) {
  const router = Router();
  router.use(requirePermission('content:read'));
  const write = requirePermission('content:write');
  const order = def.orderBy ?? 'sort_order, id';

  const load = async (id, conn = null) => {
    const row = await queryOne(`SELECT * FROM ${def.table} WHERE id = ?`, [id], conn);
    if (!row) throw errors.notFound(`${def.label} not found.`);
    return row;
  };
  const present = async (rows) => (def.present ? def.present(rows) : rows.map(def.fromRow));

  router.get('/', async (req, res) => ok(res, await present(await query(`SELECT * FROM ${def.table} ORDER BY ${order}`))));

  router.get('/:id', async (req, res) => ok(res, (await present([await load(idParam(req.params.id))]))[0]));

  router.post('/', write, async (req, res) => {
    const data = parse(def.schema, req.body ?? {});
    if (def.validate) await def.validate(data, null);
    const cols = def.toColumns(data);
    if (def.sortable === false) delete cols.sort_order;
    else if (cols.sort_order === undefined || cols.sort_order === null) {
      cols.sort_order = Number((await queryOne(`SELECT COALESCE(MAX(sort_order), 0) + 10 AS n FROM ${def.table}`)).n);
    }
    const names = Object.keys(cols);
    const result = await query(`INSERT INTO ${def.table} (${names.join(', ')}) VALUES (${names.map(() => '?').join(', ')})`, Object.values(cols));
    await audit(req, `${def.resource}.create`, def.resource, result.insertId, data);
    cache.invalidate();
    ok(res, (await present([await load(Number(result.insertId))]))[0], null, 201);
  });

  router.put('/:id', write, async (req, res) => {
    const id = idParam(req.params.id);
    const priorRow = await load(id);
    const before = def.fromRow(priorRow);
    const data = parse(def.schema, req.body ?? {});
    if (def.validate) await def.validate(data, id);
    const cols = def.toColumns(data);
    if (cols.sort_order === undefined || cols.sort_order === null) delete cols.sort_order;
    if(def.table==='services') {
      // Only public-facing changes advance the displayed service modification date.
      // Internal keyword edits and ordering do not change service detail content.
      const privateFields=new Set(['focus_keyword','secondary_keywords','sort_order','show_in_solutions']);
      const comparable=v=>v===null||v===undefined?'':String(v);
      if(Object.keys(cols).some(k=>!privateFields.has(k)&&comparable(cols[k])!==comparable(priorRow[k]))) cols.public_updated_at=new Date();
    }
    const names = Object.keys(cols);
    await query(`UPDATE ${def.table} SET ${names.map((n) => `${n} = ?`).join(', ')} WHERE id = ?`, [...Object.values(cols), id]);
    await audit(req, `${def.resource}.update`, def.resource, id, safeDiff(before, { ...before, ...data }));
    cache.invalidate();
    ok(res, (await present([await load(id)]))[0]);
  });

  router.delete('/:id', write, async (req, res) => {
    const id = idParam(req.params.id);
    const before = def.fromRow(await load(id));
    if (def.beforeDelete) await def.beforeDelete(before);
    await query(`DELETE FROM ${def.table} WHERE id = ?`, [id]);
    await audit(req, `${def.resource}.delete`, def.resource, id, before);
    cache.invalidate();
    ok(res, { deleted: true });
  });

  router.post('/reorder', write, async (req, res) => {
    if (def.sortable === false) throw errors.notFound();
    const { ids } = parse(z.object({ ids: z.array(z.number().int().positive()).min(1).max(500) }), req.body ?? {});
    await withTransaction(async (conn) => {
      for (let i = 0; i < ids.length; i += 1) await query(`UPDATE ${def.table} SET sort_order = ? WHERE id = ?`, [(i + 1) * 10, ids[i]], conn);
      await audit(req, `${def.resource}.reorder`, def.resource, null, { ids }, conn);
    });
    cache.invalidate();
    ok(res, await present(await query(`SELECT * FROM ${def.table} ORDER BY ${order}`)));
  });

  return router;
}

const optionalSort = sortField().optional();

async function assertUniqueSlug(table, slug, id, label) {
  const row = await queryOne(`SELECT id FROM ${table} WHERE slug = ? AND id <> ?`, [slug, id ?? 0]);
  if (row) throw errors.conflict(`Another ${label} already uses that address.`, { fields: { slug: 'This address is already in use.' } });
}

export function servicesRouter() {
  return crudRouter({
    table: 'services',
    resource: 'service',
    label: 'Service',
    schema: z.object({
      title: line(150, { required: true, label: 'The title' }),
      slug: slugField(),
      icon: iconField(),
      imageMediaId: mediaIdField(),
      imageAlt: line(300),
      summary: line(400),
      detailsHtml: richText(),
      metaTitle: line(110).default(''),
      metaDescription: line(320).default(''),
      priceMin: z.number().min(0).max(9999999999.99).nullable().optional(),
      priceMax: z.number().min(0).max(9999999999.99).nullable().optional(),
      currency: z.enum(currencies).optional(),
      priceUnit: z.enum(priceUnits).optional(),
      showPrice: z.boolean().optional(),
      showInSolutions: z.boolean().optional(),
      noindex: z.boolean().optional(),
      ...Object.fromEntries(editorialFields.map(k=>[k,multiline(3000).optional()])),
      focusKeyword: line(200).optional(),
      secondaryKeywords: multiline(3000).optional(),
      faqItems: z.array(z.object({question:line(300,{required:true}),answer:multiline(3000,{required:true}),status:statusField()})).max(20).optional(),
      parentServiceId: z.number().int().nonnegative().optional(),
      relatedPaths: multiline(6000).refine(v=>parseRelatedPaths(v).length<=40 && parseRelatedPaths(v).every(validRelatedPath),'Enter up to 40 page or portfolio paths, one per line.').optional(),
      status: statusField(),
      sortOrder: optionalSort,
    }),
    validate: async (data, id) => {
      const prior = id ? await queryOne('SELECT price_min,price_max,show_price FROM services WHERE id=?',[id]) : null;
      const min=data.priceMin===undefined?(prior?.price_min==null?null:Number(prior.price_min)):data.priceMin;
      const max=data.priceMax===undefined?(prior?.price_max==null?null:Number(prior.price_max)):data.priceMax;
      const show=data.showPrice ?? Boolean(Number(prior?.show_price));
      if ((show || (min>0 && max>0)) && !validPriceRange(min,max)) throw errors.invalid('Enter a valid positive price range before showing prices.',{fields:{priceMax:'Maximum must be at least the positive minimum.'}});
      await assertUniqueSlug('services', data.slug, id, 'service');
      const reserved = Object.values(SERVICE_ALIASES);
      const existing = id ? await queryOne('SELECT slug,parent_service_id FROM services WHERE id=?',[id]) : null;
      if(existing && reserved.includes(`/services/${existing.slug}`) && data.slug!==existing.slug) throw errors.conflict('This is a canonical service address. Unpublish it instead of changing its slug.');
      if(data.status==='published' && Object.hasOwn(SERVICE_ALIASES,`/services/${data.slug}`)) throw errors.conflict('This legacy address redirects to its canonical service. Keep this record as a draft and edit the canonical service instead.');
      if(data.parentServiceId) {
        const parent=await queryOne('SELECT id,parent_service_id FROM services WHERE id=?',[data.parentServiceId]);
        const children=id ? await queryOne('SELECT id FROM services WHERE parent_service_id=? LIMIT 1',[id]) : null;
        if(!parent || Number(parent.id)===id || parent.parent_service_id || children) throw errors.invalid('Choose a top-level parent; a service cannot be its own parent or create a nested hierarchy.',{fields:{parentServiceId:'Choose a top-level service with no parent.'}});
      }
      if (data.imageMediaId) await assertMediaExists([data.imageMediaId]);
    },
    toColumns: (d) => ({
      title: d.title,
      slug: d.slug,
      icon: d.icon,
      image_media_id: d.imageMediaId,
      image_alt: d.imageAlt,
      summary: d.summary,
      details_html: d.detailsHtml,
      meta_title: d.metaTitle,
      meta_description: d.metaDescription,
      ...(d.priceMin!==undefined ? {price_min:d.priceMin||null}:{}),
      ...(d.priceMax!==undefined ? {price_max:d.priceMax||null}:{}),
      ...(d.currency!==undefined ? {currency:d.currency}:{}),
      ...(d.priceUnit!==undefined ? {price_unit:d.priceUnit}:{}),
      ...(d.showPrice!==undefined ? {show_price:d.showPrice?1:0}:{}),
      ...Object.fromEntries(editorialFields.flatMap((k,i)=>d[k]===undefined?[]:[[editorialColumns[i],d[k]]])),
      ...(d.noindex!==undefined ? {noindex:d.noindex?1:0}:{}),
      ...(d.showInSolutions!==undefined ? {show_in_solutions:d.showInSolutions?1:0}:{}),
      ...(d.focusKeyword!==undefined ? {focus_keyword:d.focusKeyword}:{}),
      ...(d.secondaryKeywords!==undefined ? {secondary_keywords:d.secondaryKeywords}:{}),
      ...(d.faqItems!==undefined ? {faq_items:JSON.stringify(d.faqItems)}:{}),
      ...(d.parentServiceId!==undefined ? {parent_service_id:d.parentServiceId || null} : {}),
      ...(d.relatedPaths!==undefined ? {related_paths:parseRelatedPaths(d.relatedPaths).join('\n')} : {}),
      status: d.status,
      sort_order: d.sortOrder,
    }),
    fromRow: (r) => ({
      id: Number(r.id),
      title: r.title,
      slug: r.slug,
      icon: r.icon,
      imageMediaId: r.image_media_id === null || r.image_media_id === undefined ? null : Number(r.image_media_id),
      imageAlt: r.image_alt ?? '',
      summary: r.summary,
      detailsHtml: r.details_html,
      metaTitle: r.meta_title,
      metaDescription: r.meta_description,
      ...serviceCardFields(r,{admin:true}),
      ...serviceEditorial(r),
      noindex:Boolean(r.noindex),
      ...(r.faq_items == null ? {faqItems:editorialFaqs(r.slug)} : {}),
      showInSolutions: solutionCardVisible({slug:r.slug,showInSolutions:r.show_in_solutions==null?null:Boolean(r.show_in_solutions)}),
      parentServiceId: Number(r.parent_service_id) || 0,
      relatedPaths: r.related_paths || '',
      status: r.status,
      sortOrder: r.sort_order,
      updatedAt: r.updated_at,
    }),
  });
}

export function faqsRouter() {
  return crudRouter({
    table: 'faqs',
    resource: 'faq',
    label: 'FAQ',
    schema: z.object({
      question: line(300, { required: true, label: 'The question' }),
      answerHtml: richText().refine((v) => v.replace(/<[^>]*>/g, '').trim().length > 0, 'The answer is required.'),
      icon: iconField(),
      status: statusField(),
      sortOrder: optionalSort,
    }),
    toColumns: (d) => ({ question: d.question, answer_html: d.answerHtml, icon: d.icon, status: d.status, sort_order: d.sortOrder }),
    fromRow: (r) => ({ id: Number(r.id), question: r.question, answerHtml: r.answer_html, icon: r.icon, status: r.status, sortOrder: r.sort_order, updatedAt: r.updated_at }),
  });
}

export function toolsRouter() {
  const fromRow = (r) => ({
    id: Number(r.id),
    label: r.label,
    logoKey: r.logo_key,
    logoMediaId: r.logo_media_id === null ? null : Number(r.logo_media_id),
    status: r.status,
    sortOrder: r.sort_order,
    updatedAt: r.updated_at,
  });
  return crudRouter({
    table: 'tools',
    resource: 'tool',
    label: 'Tool',
    schema: z.object({
      label: line(80, { required: true, label: 'The label' }),
      logoKey: z.enum(TOOL_LOGO_KEYS),
      logoMediaId: mediaIdField(),
      status: statusField(),
      sortOrder: optionalSort,
    }),
    validate: async (data) => {
      if (data.logoMediaId) await assertMediaExists([data.logoMediaId]);
    },
    toColumns: (d) => ({ label: d.label, logo_key: d.logoKey, logo_media_id: d.logoMediaId, status: d.status, sort_order: d.sortOrder }),
    fromRow,
    present: async (rows) => {
      const map = await getMediaMap(rows.map((r) => r.logo_media_id));
      return rows.map((r) => ({ ...fromRow(r), logo: r.logo_media_id ? (map.get(Number(r.logo_media_id)) ?? null) : null }));
    },
  });
}

export function teamRouter() {
  const fromRow = (r) => ({
    id: Number(r.id),
    name: r.name,
    role: r.role,
    education: r.education || '',
    experience: r.experience || '',
    bio: r.bio,
    expertise: r.expertise || '',
    responsibilities: r.responsibilities || '',
    photoMediaId: r.photo_media_id === null ? null : Number(r.photo_media_id),
    photoAlt: r.photo_alt,
    status: r.status,
    sortOrder: r.sort_order,
    updatedAt: r.updated_at,
  });
  return crudRouter({
    table: 'team_members',
    resource: 'team_member',
    label: 'Team member',
    schema: z.object({
      name: line(150, { required: true, label: 'The name' }),
      role: line(150),
      education: line(300).optional(),
      experience: line(150).optional(),
      bio: multiline(1200),
      expertise: multiline(1200).optional(),
      responsibilities: multiline(1200).optional(),
      photoMediaId: mediaIdField(),
      photoAlt: line(300),
      status: statusField(),
      sortOrder: optionalSort,
    }),
    validate: async (data) => {
      if (data.photoMediaId) await assertMediaExists([data.photoMediaId]);
    },
    toColumns: (d) => ({ name: d.name, role: d.role, education: d.education ?? '', experience: d.experience ?? '', bio: d.bio, expertise: d.expertise ?? '', responsibilities: d.responsibilities ?? '', photo_media_id: d.photoMediaId, photo_alt: d.photoAlt, status: d.status, sort_order: d.sortOrder }),
    fromRow,
    present: async (rows) => {
      const map = await getMediaMap(rows.map((r) => r.photo_media_id));
      return rows.map((r) => ({ ...fromRow(r), photo: r.photo_media_id ? (map.get(Number(r.photo_media_id)) ?? null) : null }));
    },
  });
}

export function navigationRouter() {
  return crudRouter({
    table: 'navigation_items',
    resource: 'navigation',
    label: 'Navigation link',
    orderBy: 'location, sort_order, id',
    schema: z.object({
      location: z.enum(NAV_LOCATIONS),
      label: line(80, { required: true, label: 'The label' }),
      url: linkField({ required: true }),
      newTab: z.boolean(),
      visible: z.boolean(),
      sortOrder: optionalSort,
    }),
    toColumns: (d) => ({ location: d.location, label: d.label, url: d.url, open_new_tab: d.newTab ? 1 : 0, visible: d.visible ? 1 : 0, sort_order: d.sortOrder }),
    fromRow: (r) => ({ id: Number(r.id), location: r.location, label: r.label, url: r.url, newTab: Boolean(r.open_new_tab), visible: Boolean(r.visible), sortOrder: r.sort_order }),
  });
}

export function socialRouter() {
  return crudRouter({
    table: 'social_links',
    resource: 'social_link',
    label: 'Social link',
    schema: z
      .object({
        platform: z.enum(SOCIAL_PLATFORMS),
        label: line(80),
        url: externalUrlField(),
        verified: z.boolean(),
        visible: z.boolean(),
        sortOrder: optionalSort,
      })
      .refine((d) => !d.verified || d.url !== '', { message: 'Add the profile URL before marking the link as verified.', path: ['verified'] }),
    toColumns: (d) => ({ platform: d.platform, label: d.label, url: d.url, verified: d.verified ? 1 : 0, visible: d.visible ? 1 : 0, sort_order: d.sortOrder }),
    fromRow: (r) => ({ id: Number(r.id), platform: r.platform, label: r.label, url: r.url, verified: Boolean(r.verified), visible: Boolean(r.visible), sortOrder: r.sort_order }),
  });
}

export function redirectsRouter() {
  const pathField = z
    .string()
    .max(190)
    .transform((v) => v.trim().replace(/\/+$/, '') || '/')
    .refine((v) => /^\/[A-Za-z0-9/_.~%-]*$/.test(v), 'Enter a path on this site that starts with /, for example /old-page.')
    .refine((v) => !/^\/(api|admin|media|assets)(\/|$)/.test(v), 'Redirects cannot be created for system paths.');
  return crudRouter({
    table: 'redirects',
    resource: 'redirect',
    label: 'Redirect',
    orderBy: 'from_path',
    sortable: false,
    schema: z
      .object({ fromPath: pathField, toUrl: linkField({ required: true }), statusCode: z.union([z.literal(301), z.literal(302)]), active: z.boolean() })
      .refine((d) => d.fromPath !== d.toUrl, { message: 'A redirect cannot point to itself.', path: ['toUrl'] }),
    validate: async (data, id) => {
      const clash = await queryOne('SELECT id FROM redirects WHERE from_path = ? AND id <> ?', [data.fromPath, id ?? 0]);
      if (clash) throw errors.conflict('A redirect for that path already exists.', { fields: { fromPath: 'A redirect for this path already exists.' } });
      const old=id ? await queryOne('SELECT from_path FROM redirects WHERE id=?',[id]) : null;
      const base=(await getSetting('seo')).baseUrl;
      if (old && Object.hasOwn(SERVICE_ALIASES,old.from_path) && old.from_path!==data.fromPath) throw errors.conflict('Canonical service redirects cannot be moved.');
      if (Object.hasOwn(SERVICE_ALIASES,data.fromPath) && (!data.active || data.statusCode!==301 || sameOriginPath(data.toUrl,base)!==SERVICE_ALIASES[data.fromPath])) throw errors.conflict('This permanent service redirect must retain its canonical destination.');
      if(data.active && Object.values(SERVICE_ALIASES).includes(data.fromPath)) throw errors.conflict('A canonical service URL cannot redirect elsewhere.');
      const rows=await query('SELECT from_path,to_url,status_code FROM redirects WHERE active=1 AND id<>?',[id ?? 0]);
      const graph=new Map(rows.map(r=>[r.from_path,{to:sameOriginPath(r.to_url,base),status:Number(r.status_code)}]));
      if(data.active) graph.set(data.fromPath,{to:sameOriginPath(data.toUrl,base),status:data.statusCode});
      if([...graph.keys()].some(path=>finalRedirect(path,graph)===null)) throw errors.conflict('That would leave a redirect loop. Resolve the conflicting redirects first.');
    },
    beforeDelete: async row=>{if(Object.hasOwn(SERVICE_ALIASES,row.fromPath)) throw errors.conflict('This is a permanent canonical service redirect and cannot be deleted.');},
    toColumns: (d) => ({ from_path: d.fromPath, to_url: d.toUrl, status_code: d.statusCode, active: d.active ? 1 : 0 }),
    fromRow: (r) => ({ id: Number(r.id), fromPath: r.from_path, toUrl: r.to_url, statusCode: r.status_code, active: Boolean(r.active) }),
  });
}

/* ---------------------------- Projects ---------------------------- */

const projectSchema = z
  .object({
    name: line(200, { required: true, label: 'The project name' }),
    slug: slugField(),
    category: line(120),
    summary: line(600),
    liveUrl: externalUrlField(),
    liveUrlVerified: z.boolean(),
    coverMediaId: mediaIdField(),
    coverAlt: line(300),
    featured: z.boolean(),
    status: statusField(),
    noindex: z.boolean(),
    metaTitle: line(110),
    metaDescription: line(320),
    sortOrder: sortField().optional(),
    tags: z
      .array(line(60, { required: true, label: 'A tag' }))
      .max(20)
      .transform((arr) => [...new Set(arr)]),
    sections: z.array(z.object({ heading: line(200), bodyHtml: richText() })).max(20),
    images: z.array(z.object({ mediaId: z.number().int().positive(), alt: line(300), caption: line(300) })).max(30),
  })
  .refine((d) => !d.liveUrlVerified || d.liveUrl !== '', { message: 'Add the live URL before marking it as verified.', path: ['liveUrlVerified'] });

async function loadProject(id, conn = null) {
  const p = await queryOne('SELECT * FROM projects WHERE id = ?', [id], conn);
  if (!p) throw errors.notFound('Project not found.');
  const [tags, sections, images] = await Promise.all([
    query('SELECT tag FROM project_tags WHERE project_id = ? ORDER BY sort_order, tag', [id]),
    query('SELECT heading, body_html FROM project_sections WHERE project_id = ? ORDER BY sort_order, id', [id]),
    query('SELECT media_id, alt_text, caption FROM project_images WHERE project_id = ? ORDER BY sort_order, id', [id]),
  ]);
  const map = await getMediaMap([p.cover_media_id, ...images.map((i) => i.media_id)]);
  return {
    id: Number(p.id),
    name: p.name,
    slug: p.slug,
    category: p.category,
    summary: p.summary,
    liveUrl: p.live_url,
    liveUrlVerified: Boolean(p.live_url_verified),
    coverMediaId: p.cover_media_id === null ? null : Number(p.cover_media_id),
    cover: p.cover_media_id ? (map.get(Number(p.cover_media_id)) ?? null) : null,
    coverAlt: p.cover_alt,
    featured: Boolean(p.featured),
    status: p.status,
    noindex: Boolean(p.noindex),
    metaTitle: p.meta_title,
    metaDescription: p.meta_description,
    sortOrder: p.sort_order,
    updatedAt: p.updated_at,
    tags: tags.map((t) => t.tag),
    sections: sections.map((s) => ({ heading: s.heading, bodyHtml: s.body_html })),
    images: images.map((i) => ({ mediaId: Number(i.media_id), alt: i.alt_text, caption: i.caption, media: map.get(Number(i.media_id)) ?? null })),
  };
}

async function writeProjectChildren(conn, id, data) {
  await query('DELETE FROM project_tags WHERE project_id = ?', [id], conn);
  await query('DELETE FROM project_sections WHERE project_id = ?', [id], conn);
  await query('DELETE FROM project_images WHERE project_id = ?', [id], conn);
  for (const [i, tag] of data.tags.entries()) await query('INSERT INTO project_tags (project_id, tag, sort_order) VALUES (?,?,?)', [id, tag, i], conn);
  for (const [i, s] of data.sections.entries()) {
    await query('INSERT INTO project_sections (project_id, heading, body_html, sort_order) VALUES (?,?,?,?)', [id, s.heading, s.bodyHtml, i], conn);
  }
  for (const [i, img] of data.images.entries()) {
    await query('INSERT INTO project_images (project_id, media_id, alt_text, caption, sort_order) VALUES (?,?,?,?,?)', [id, img.mediaId, img.alt, img.caption, i], conn);
  }
}

const projectColumns = (d) => [
  d.name,
  d.slug,
  d.category,
  d.summary,
  d.liveUrl,
  d.liveUrlVerified ? 1 : 0,
  d.coverMediaId,
  d.coverAlt,
  d.featured ? 1 : 0,
  d.status,
  d.noindex ? 1 : 0,
  d.metaTitle,
  d.metaDescription,
];

export function projectsRouter() {
  const router = Router();
  router.use(requirePermission('content:read'));
  const write = requirePermission('content:write');

  router.get('/', async (req, res) => {
    const rows = await query('SELECT * FROM projects ORDER BY sort_order, id');
    const map = await getMediaMap(rows.map((r) => r.cover_media_id));
    ok(
      res,
      rows.map((p) => ({
        id: Number(p.id),
        name: p.name,
        slug: p.slug,
        category: p.category,
        featured: Boolean(p.featured),
        status: p.status,
        noindex: Boolean(p.noindex),
        hasVerifiedLiveUrl: Boolean(p.live_url && p.live_url_verified),
        cover: p.cover_media_id ? (map.get(Number(p.cover_media_id)) ?? null) : null,
        sortOrder: p.sort_order,
        updatedAt: p.updated_at,
      })),
    );
  });

  router.get('/:id', async (req, res) => ok(res, await loadProject(idParam(req.params.id))));

  router.post('/', write, async (req, res) => {
    const data = parse(projectSchema, req.body ?? {});
    await assertUniqueSlug('projects', data.slug, null, 'project');
    await assertMediaExists([data.coverMediaId, ...data.images.map((i) => i.mediaId)]);
    const id = await withTransaction(async (conn) => {
      const sort = data.sortOrder ?? Number((await queryOne('SELECT COALESCE(MAX(sort_order), 0) + 10 AS n FROM projects', [], conn)).n);
      const result = await query(
        `INSERT INTO projects (name, slug, category, summary, live_url, live_url_verified, cover_media_id, cover_alt, featured, status, noindex, meta_title, meta_description, sort_order)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [...projectColumns(data), sort],
        conn,
      );
      await writeProjectChildren(conn, result.insertId, data);
      await audit(req, 'project.create', 'project', result.insertId, { name: data.name, slug: data.slug, status: data.status }, conn);
      return Number(result.insertId);
    });
    cache.invalidate();
    ok(res, await loadProject(id), null, 201);
  });

  router.put('/:id', write, async (req, res) => {
    const id = idParam(req.params.id);
    const before = await loadProject(id);
    const data = parse(projectSchema, req.body ?? {});
    await assertUniqueSlug('projects', data.slug, id, 'project');
    await assertMediaExists([data.coverMediaId, ...data.images.map((i) => i.mediaId)]);
    await withTransaction(async (conn) => {
      await query(
        `UPDATE projects SET name = ?, slug = ?, category = ?, summary = ?, live_url = ?, live_url_verified = ?, cover_media_id = ?, cover_alt = ?, featured = ?, status = ?, noindex = ?, meta_title = ?, meta_description = ?
          WHERE id = ?`,
        [...projectColumns(data), id],
        conn,
      );
      if (data.sortOrder !== undefined) await query('UPDATE projects SET sort_order = ? WHERE id = ?', [data.sortOrder, id], conn);
      const childrenChanged=JSON.stringify([before.tags,before.sections,before.images.map(({media:_media,...image})=>image)])!==JSON.stringify([data.tags,data.sections,data.images]);
      await writeProjectChildren(conn, id, data);
      if(childrenChanged)await query('UPDATE projects SET updated_at=UTC_TIMESTAMP() WHERE id=?',[id],conn);
      const { cover: _c, updatedAt: _u, ...beforeFields } = before;
      await audit(req, 'project.update', 'project', id, safeDiff({ ...beforeFields, images: before.images.map(({ media: _m, ...i }) => i) }, { ...beforeFields, ...data }), conn);
    });
    cache.invalidate();
    ok(res, await loadProject(id));
  });

  router.delete('/:id', write, async (req, res) => {
    const id = idParam(req.params.id);
    const before = await loadProject(id);
    await query('DELETE FROM projects WHERE id = ?', [id]);
    await audit(req, 'project.delete', 'project', id, { name: before.name, slug: before.slug });
    cache.invalidate();
    ok(res, { deleted: true });
  });

  router.post('/reorder', write, async (req, res) => {
    const { ids } = parse(z.object({ ids: z.array(z.number().int().positive()).min(1).max(500) }), req.body ?? {});
    await withTransaction(async (conn) => {
      for (let i = 0; i < ids.length; i += 1) await query('UPDATE projects SET sort_order = ? WHERE id = ?', [(i + 1) * 10, ids[i]], conn);
      await audit(req, 'project.reorder', 'project', null, { ids }, conn);
    });
    cache.invalidate();
    ok(res, { reordered: true });
  });

  return router;
}
