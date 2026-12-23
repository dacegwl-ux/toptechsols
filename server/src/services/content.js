import { canonicalMatches, pageLastmod, latestDate } from '../../../shared/technicalSeo.js';
import { serviceEditorial, editorialFaqs } from '../../../shared/serviceEditorial.js';
import { serviceCardFields } from '../../../shared/serviceCards.js';
import { SERVICE_ALIASES, finalRedirect, publicDestination, uniqueNavigation, sameOriginPath, buildRelatedContent } from '../../../shared/serviceArchitecture.js';
import { publicationStatus, publicationTime, isPublicLink } from '../../../shared/publicVisibility.js';
import { query, queryOne, withTransaction } from '../db.js';
import { cache } from '../lib/cache.js';
import { errors } from '../lib/http.js';
import { sanitizeContent, publicRichText } from '../lib/sanitize.js';
import { audit } from '../lib/audit.js';
import { getAllSettings } from './settings.js';
import { getMediaMap, assertMediaExists } from './media.js';
import { collectMediaIds } from '../../../shared/sections.js';
import { publicCardImages } from './imageSlots.js';
import { resolveRoute, pagePath, normalizePath, legacyHomeDestination } from '../../../shared/routes.js';

const iso = (d) => (d ? new Date(d).toISOString() : null);

// Replaces every { mediaId } reference with a resolved `media` object (URLs, size, srcset).
function attachMedia(value, map) {
  if (Array.isArray(value)) return value.map((v) => attachMedia(v, map));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = attachMedia(v, map);
    if ('mediaId' in value) out.media = value.mediaId ? (map.get(value.mediaId) ?? null) : null;
    return out;
  }
  return value;
}

async function resolveSections(content, { includeHidden = false } = {}) {
  const sections = (content?.sections ?? []).filter((s) => includeHidden || s.visible !== false);
  const map = await getMediaMap(collectMediaIds(sections));
  return attachMedia(sections, map);
}

/* ------------------------------------------------------------------ */
/* Public read side (published content only, cached)                   */
/* ------------------------------------------------------------------ */

const projectCard = (p, tags, map) => ({
  id: Number(p.id),
  name: p.name,
  slug: p.slug,
  category: p.category,
  summary: p.summary,
  featured: Boolean(p.featured),
  cover: p.cover_media_id ? (map.get(Number(p.cover_media_id)) ?? null) : null,
  coverAlt: p.cover_alt,
  // A live link is only ever exposed when an admin has explicitly marked it verified.
  liveUrl: p.live_url && p.live_url_verified ? p.live_url : '',
  tags,
});

async function buildSite() {
  const settings = await getAllSettings();
  const [nav, social, services, tools, faqs, projects, tagRows, imageRows, team, articleRows, pageRows, redirects] = await Promise.all([
    query('SELECT id, location, label, url, open_new_tab FROM navigation_items WHERE visible = 1 ORDER BY location, sort_order, id'),
    query("SELECT id, platform, label, url FROM social_links WHERE visible = 1 AND verified = 1 AND url <> '' ORDER BY sort_order, id"),
    query("SELECT id, title, slug, icon, image_media_id, image_alt, summary, details_html, updated_at, parent_service_id, related_paths, price_min, price_max, currency, price_unit, show_price, show_in_solutions FROM services WHERE status = 'published' ORDER BY sort_order, id"),
    query("SELECT id, label, logo_key, logo_media_id FROM tools WHERE status = 'published' ORDER BY sort_order, id"),
    query("SELECT id, question, answer_html, icon FROM faqs WHERE status = 'published' ORDER BY sort_order, id"),
    query("SELECT * FROM projects WHERE status = 'published' ORDER BY sort_order, id"),
    query("SELECT t.project_id, t.tag FROM project_tags t JOIN projects p ON p.id = t.project_id WHERE p.status = 'published' ORDER BY t.sort_order, t.tag"),
    query("SELECT i.project_id, i.media_id, i.alt_text FROM project_images i JOIN projects p ON p.id = i.project_id WHERE p.status = 'published' ORDER BY i.sort_order, i.id"),
    query("SELECT id, name, role, education, experience, bio, expertise, responsibilities, photo_media_id, photo_alt FROM team_members WHERE status = 'published' ORDER BY sort_order, id"),
    query(
      `SELECT p.slug, r.title, p.category, p.meta_description, p.og_media_id, p.published_at, r.created_at AS revised_at, r.content_json
         FROM pages p JOIN content_revisions r ON r.id = p.published_revision_id
        WHERE p.category <> '' AND (p.published_at IS NULL OR p.published_at <= UTC_TIMESTAMP()) ORDER BY p.published_at DESC, p.id DESC`,
    ),
    query('SELECT p.slug, r.title, p.meta_description, p.category, published_revision_id IS NOT NULL AND (published_at IS NULL OR published_at <= UTC_TIMESTAMP()) AS live FROM pages p LEFT JOIN content_revisions r ON r.id = p.published_revision_id'),
    getActiveRedirects(settings.seo.baseUrl),
  ]);

  const mediaIds = new Set([settings.brand.logoMediaId, settings.brand.footerLogoMediaId, settings.brand.faviconMediaId, settings.seo.defaultOgMediaId]);
  tools.forEach((t) => mediaIds.add(Number(t.logo_media_id)));
  projects.forEach((p) => mediaIds.add(Number(p.cover_media_id)));
  imageRows.forEach((i) => mediaIds.add(Number(i.media_id)));
  team.forEach((m) => mediaIds.add(Number(m.photo_media_id)));
  services.forEach((s) => mediaIds.add(Number(s.image_media_id)));
  // Article cards use the page's social image, or else the first image in its content.
  const articles = articleRows.map((a) => {
    const content = JSON.parse(a.content_json);
    const firstImage = [...collectMediaIds((content.sections ?? []).filter((sec) => sec.visible !== false && sec.type !== 'cta_banner'))][0] ?? null;
    const coverId = Number(a.og_media_id) || firstImage;
    if (coverId) mediaIds.add(coverId);
    const words = JSON.stringify(content)
      .replace(/<[^>]+>/g, ' ')
      .split(/\s+/).length;
    const header = content.sections?.find((sec) => sec.type === 'page_header');
    return {
      slug: a.slug,
      title: header?.data?.heading || a.title,
      category: a.category,
      excerpt: a.meta_description || header?.data?.intro || '',
      coverId,
      readingMinutes: Math.max(2, Math.round(words / 220)),
      publishedAt: iso(a.published_at),
      updatedAt: iso(a.revised_at),
    };
  });
  const map = await getMediaMap(mediaIds);
  const media = (id) => (id ? (map.get(Number(id)) ?? null) : null);

  const liveSlugs = new Set(pageRows.filter(p => p.live).map(p => p.slug));
  const isFinal = path => !redirects.has(path) && !Object.hasOwn(SERVICE_ALIASES,path);
  const publicRedirects = Object.fromEntries([...redirects.keys()].map(path=>[path,finalRedirect(path,redirects)?.to ?? null]));
  const publicPaths = [...liveSlugs].filter(slug=>!pagePath(slug).startsWith('/solutions/') && isFinal(pagePath(slug))).map(pagePath);
  const liveProjects = liveSlugs.has('portfolio') && isFinal('/portfolio') ? projects.filter(p=>isFinal(`/portfolio/${p.slug}`)) : [];
  // Service pages live under /services/… while either listing page (Services or Solutions) is live.
  const servicesListed = (liveSlugs.has('services') && isFinal('/services')) || (liveSlugs.has('solutions') && isFinal('/solutions'));
  const liveServices = servicesListed ? services.filter(s=>isFinal(`/services/${s.slug}`)) : [];
  publicPaths.push(...liveProjects.map(p => `/portfolio/${p.slug}`), ...liveServices.map(s => `/services/${s.slug}`));
  const navigation = { header: [], footer_quick: [], footer_services: [], footer_legal: [] };
  for (const item of nav) {
    const url = publicDestination(legacyHomeDestination(item.url),publicRedirects,settings.seo.baseUrl);
    if (isPublicLink({publicPaths,publicRedirects},url)) navigation[item.location]?.push({ id: Number(item.id), label: item.label, url, newTab: Boolean(item.open_new_tab) });
  }
  for (const key of Object.keys(navigation)) navigation[key]=uniqueNavigation(navigation[key]);
  // Only real published targets are exposed; do not imply that a related project
  // is evidence of a service being delivered. Labels are the actual CMS titles.
  const relatedTargets = Object.fromEntries([
    ...pageRows.filter(p=>p.live && publicPaths.includes(pagePath(p.slug))).map(p=>[pagePath(p.slug),{title:p.title,kind:p.category?'Guide / article':'Related page'}]),
    ...liveProjects.map(p=>[`/portfolio/${p.slug}`,{title:p.name,kind:'Portfolio project'}]),
  ]);
  const relatedContent = buildRelatedContent(liveServices,relatedTargets,publicRedirects);

  const contact = {};
  for (const [k, v] of Object.entries(settings.contact)) if (v) contact[k] = v;

  return {
    brand: {
      name: settings.brand.name,
      tagline: settings.brand.tagline,
      description: settings.brand.description,
      logo: media(settings.brand.logoMediaId),
      footerLogo: media(settings.brand.footerLogoMediaId),
      favicon: media(settings.brand.faviconMediaId),
      logoHeight: settings.brand.logoHeight,
      logoHeightMobile: settings.brand.logoHeightMobile,
      footerLogoHeight: settings.brand.footerLogoHeight,
      showName: settings.brand.showName !== false,
      showTagline: settings.brand.showTagline !== false,
      taglineGap: settings.brand.taglineGap ?? 6,
    },
    theme: settings.theme,
    cardImages: await publicCardImages(),
    seo: {
      baseUrl: settings.seo.baseUrl,
      defaultTitle: settings.seo.defaultTitle,
      titleTemplate: settings.seo.titleTemplate,
      defaultDescription: settings.seo.defaultDescription,
      defaultOgImage: media(settings.seo.defaultOgMediaId)?.url ?? '',
      robotsPolicy: settings.seo.robotsPolicy,
      internationalCoverage: settings.seo.internationalCoverage === true,
    },
    layout: settings.layout,
    contact,
    quoteForm: settings.quoteForm,
    leads: settings.leads,
    articles: articles.filter(a=>publicPaths.includes(`/${a.slug}`)).map(({ coverId, ...a }) => ({ ...a, cover: media(coverId) })),
    analyticsId: settings.integrations.analyticsId,
    publicPaths,
    publicRedirects,
    relatedContent,
    navigation,
    social: social.map((s) => ({ id: Number(s.id), platform: s.platform, label: s.label, url: s.url })),
    services: liveServices.map((s) => ({
      id: Number(s.id),
      title: s.title,
      slug: s.slug,
      icon: s.icon,
      image: media(s.image_media_id),
      imageAlt: s.image_alt,
      summary: s.summary,
      detailsHtml: s.details_html,
      ...serviceCardFields(s),
      showInSolutions: s.show_in_solutions==null?null:Boolean(s.show_in_solutions),
      parentServiceId: s.parent_service_id ? Number(s.parent_service_id) : null,
    })),
    team: team.map((m) => ({ id: Number(m.id), name: m.name, role: m.role, education: m.education || '', experience: m.experience || '', bio: m.bio, expertise: lines(m.expertise), responsibilities: lines(m.responsibilities), photo: media(m.photo_media_id), photoAlt: m.photo_alt })),
    tools: tools.map((t) => ({ id: Number(t.id), label: t.label, logoKey: t.logo_key, logo: media(t.logo_media_id) })),
    faqs: faqs.map((f) => ({ id: Number(f.id), question: f.question, answerHtml: f.answer_html, icon: f.icon })),
    projects: liveProjects.map((p) => ({
      ...projectCard(
        p,
        tagRows.filter((t) => Number(t.project_id) === Number(p.id)).map((t) => t.tag),
        map,
      ),
      // Gallery screenshots, played as a slideshow on the homepage project cards.
      slides: imageRows
        .filter((i) => Number(i.project_id) === Number(p.id))
        .map((i) => ({ media: map.get(Number(i.media_id)) ?? null, alt: i.alt_text }))
        .filter((i) => i.media)
        .slice(0, 8),
    })),
  };
}

function normalizePublicHtml(value, site) {
  if(Array.isArray(value)) return value.map(v=>normalizePublicHtml(v,site));
  if(value && typeof value==='object') return Object.fromEntries(Object.entries(value).map(([k,v])=>[k, ['html','detailsHtml','bodyHtml','answerHtml'].includes(k) && typeof v==='string' ? publicRichText(v,site) : normalizePublicHtml(v,site)]));
  return value;
}
export const getSite = () => cache.remember('site', async()=>{const site=await buildSite();return normalizePublicHtml(site,site);});

export function getPublishedPage(slug) {
  return cache.remember(`page:${slug}`, async () => {
    const row = await queryOne(
      `SELECT p.id, p.slug, p.category, p.meta_title, p.meta_description, p.canonical_url, p.noindex, p.og_media_id, p.published_at, p.seo_updated_at, r.created_at AS revision_created_at,
              r.title, r.content_json
         FROM pages p JOIN content_revisions r ON r.id = p.published_revision_id
        WHERE p.slug = ? AND (p.published_at IS NULL OR p.published_at <= UTC_TIMESTAMP())`,
      [slug],
    );
    if (!row) return null;
    const content=JSON.parse(row.content_json);
    const firstImage=[...collectMediaIds((content.sections||[]).filter(sec=>sec.visible!==false&&sec.type!=='cta_banner'))][0];
    const candidates=[row.og_media_id,firstImage].filter(Boolean);
    const imageMap=await getMediaMap(candidates);
    const og=candidates.map(id=>imageMap.get(Number(id))).find(Boolean)||null;
    return {
      slug: row.slug,
      title: row.title,
      category: row.category,
      metaTitle: row.meta_title,
      metaDescription: row.meta_description,
      canonicalUrl: row.canonical_url,
      noindex: Boolean(row.noindex),
      ogImage: og?.url ?? '',
      publishedAt: iso(row.published_at),
      updatedAt: latestDate(row.published_at,row.seo_updated_at,row.revision_created_at),
      sections: await resolveSections(content),
    };
  });
}

export function getPublishedProject(slug) {
  return cache.remember(`project:${slug}`, async () => {
    const p = await queryOne("SELECT * FROM projects WHERE slug = ? AND status = 'published'", [slug]);
    if (!p) return null;
    const [tags, sections, images] = await Promise.all([
      query('SELECT tag FROM project_tags WHERE project_id = ? ORDER BY sort_order, tag', [p.id]),
      query('SELECT heading, body_html FROM project_sections WHERE project_id = ? ORDER BY sort_order, id', [p.id]),
      query('SELECT media_id, alt_text, caption FROM project_images WHERE project_id = ? ORDER BY sort_order, id', [p.id]),
    ]);
    const map = await getMediaMap([p.cover_media_id, ...images.map((i) => i.media_id)]);
    return {
      ...projectCard(
        p,
        tags.map((t) => t.tag),
        map,
      ),
      noindex: Boolean(p.noindex),
      metaTitle: p.meta_title,
      metaDescription: p.meta_description,
      updatedAt: iso(p.updated_at),
      sections: sections.map((s) => ({ heading: s.heading, bodyHtml: s.body_html })),
      images: images.map((i) => ({ media: map.get(Number(i.media_id)) ?? null, alt: i.alt_text, caption: i.caption })).filter((i) => i.media),
    };
  });
}

export function getPublishedService(slug) {
  return cache.remember(`service:${slug}`, async () => {
    const s = await queryOne("SELECT * FROM services WHERE slug = ? AND status = 'published'", [slug]);
    if (!s) return null;
    const map = await getMediaMap([s.image_media_id]);
    return {
      id: Number(s.id),
      title: s.title,
      slug: s.slug,
      icon: s.icon,
      image: s.image_media_id ? (map.get(Number(s.image_media_id)) ?? null) : null,
      imageAlt: s.image_alt,
      summary: s.summary,
      detailsHtml: s.details_html,
      metaTitle: s.meta_title,
      metaDescription: s.meta_description,
      updatedAt: iso(s.public_updated_at || s.updated_at),
      ...serviceCardFields(s),
      ...serviceEditorial(s),
      noindex: Boolean(s.noindex),
      ...(s.faq_items == null ? {faqItems:editorialFaqs(s.slug)} : {}),
      showInSolutions: s.show_in_solutions==null?null:Boolean(s.show_in_solutions),
      parentServiceId: s.parent_service_id ? Number(s.parent_service_id) : null,
    };
  });
}

// Everything a public route needs, used by SSR. Mirrors the REST endpoints the browser calls.
const lines = (v) => String(v || '').split(/\r?\n/).map((l) => l.replace(/^[-•*\s]+/, '').trim()).filter(Boolean).slice(0, 12);

export async function resolveRouteData(pathname, site = null) {
  const source = normalizePath(pathname);
  const redirects = await getActiveRedirects(site?.seo?.baseUrl);
  const redirect = finalRedirect(source,redirects);
  // Never return a second HTML content page if the structural upgrade has not yet installed its redirect.
  if (!redirect && Object.hasOwn(SERVICE_ALIASES,source)) return {kind:'notfound'};
  if (redirect === null || (redirect && !/^\/(?!\/)/.test(redirect.to))) return { kind: 'notfound' };
  const route = resolveRoute(redirect?.to || source);
  if (route.kind === 'page') {
    const page = await getPublishedPage(route.slug);
    if (page) return { kind: 'page', page: normalizePublicHtml(page,site || await getSite()) };
  } else if (route.kind === 'project') {
    const project = !redirects.has('/portfolio') && await getPublishedPage('portfolio') ? await getPublishedProject(route.slug) : null;
    if (project) return { kind: 'project', project: normalizePublicHtml(project,site || await getSite()) };
  } else if (route.kind === 'service') {
    const listed = (!redirects.has('/services') && await getPublishedPage('services')) || (!redirects.has('/solutions') && await getPublishedPage('solutions'));
    const service = listed ? await getPublishedService(route.slug) : null;
    if (service) return { kind: 'service', service: normalizePublicHtml(service,site || await getSite()) };
  }
  return { kind: 'notfound' };
}

// Published, indexable URLs only (drafts, noindex pages and admin never appear).
export function listSitemapEntries() {
  return cache.remember('sitemap', async () => {
    const settings = await getAllSettings();
    const [pages, projects, services, parents, redirects] = await Promise.all([
      query(`SELECT p.slug,p.published_at,p.canonical_url,p.seo_updated_at,r.created_at AS revision_created_at,r.content_json FROM pages p JOIN content_revisions r ON r.id=p.published_revision_id WHERE p.noindex=0 AND (p.published_at IS NULL OR p.published_at <= UTC_TIMESTAMP()) ORDER BY p.id`),
      query("SELECT slug, updated_at FROM projects WHERE status = 'published' AND noindex = 0 ORDER BY sort_order, id"),
      query("SELECT slug, public_updated_at AS updated_at FROM services WHERE status = 'published' AND noindex = 0 ORDER BY sort_order, id"),
      query("SELECT slug FROM pages WHERE slug IN ('solutions','portfolio','services') AND published_revision_id IS NOT NULL AND (published_at IS NULL OR published_at <= UTC_TIMESTAMP())"),
      getActiveRedirects(),
    ]);
    return [
      ...pages.filter(p => !pagePath(p.slug).startsWith('/solutions/') && canonicalMatches(p.canonical_url, pagePath(p.slug), settings.seo.baseUrl)).map((p) => ({ path: pagePath(p.slug), lastmod: pageLastmod(p) })),
      ...projects.filter(()=>parents.some(p=>p.slug==='portfolio') && !redirects.has('/portfolio')).map((p) => ({ path: `/portfolio/${p.slug}`, lastmod: iso(p.updated_at) })),
      ...services.filter(()=>(parents.some(p=>p.slug==='services') && !redirects.has('/services')) || (parents.some(p=>p.slug==='solutions') && !redirects.has('/solutions'))).map((s) => ({ path: `/services/${s.slug}`, lastmod: iso(s.updated_at) })),
    ].filter(entry=>!redirects.has(entry.path) && !Object.hasOwn(SERVICE_ALIASES,entry.path));
  });
}

export function getActiveRedirects(baseUrl) {
  return cache.remember('redirects', async () => {
    const origin = baseUrl || (await getAllSettings()).seo.baseUrl;
    const rows = await query('SELECT from_path, to_url, status_code FROM redirects WHERE active = 1');
    // The one-time upgrade writes structural redirects to the database. No
    // fallback is applied before a conflicting administrator row is reviewed.
    return new Map(rows.map(r=>[r.from_path,{to:sameOriginPath(r.to_url,origin),status:Number(r.status_code)}]));
  });
}

/* ------------------------------------------------------------------ */
/* Admin write side: drafts, publish, rollback, preview                */
/* ------------------------------------------------------------------ */

const pageSummary = (row) => ({
  id: Number(row.id),
  slug: row.slug,
  title: row.title,
  path: pagePath(row.slug),
  redirectTo: SERVICE_ALIASES[pagePath(row.slug)] || null,
  isSystem: Boolean(row.is_system),
  published: publicationStatus(row.published_revision_id, row.published_at) === 'published',
  scheduled: publicationStatus(row.published_revision_id, row.published_at) === 'scheduled',
  scheduledAt: publicationStatus(row.published_revision_id, row.published_at) === 'scheduled' ? iso(row.published_at) : null,
  publishedAt: iso(row.published_at),
  hasUnpublishedChanges: Boolean(row.draft_dirty),
  draftUpdatedAt: iso(row.draft_updated_at),
  metaTitle: row.meta_title,
  metaDescription: row.meta_description,
  canonicalUrl: row.canonical_url,
  noindex: Boolean(row.noindex),
  ogMediaId: row.og_media_id === null ? null : Number(row.og_media_id),
  category: row.category ?? '',
});

export async function listPages() {
  const rows = await query('SELECT * FROM pages ORDER BY is_system DESC, id');
  return rows.map(pageSummary);
}

export async function getPageForAdmin(id) {
  const row = await queryOne('SELECT * FROM pages WHERE id = ?', [id]);
  if (!row) throw errors.notFound('Page not found.');
  const content = JSON.parse(row.draft_json);
  const map = await getMediaMap(new Set([...collectMediaIds(content), row.og_media_id]));
  return {
    ...pageSummary(row),
    publishedRevisionId: row.published_revision_id === null ? null : Number(row.published_revision_id),
    content: attachMedia(content, map),
    ogMedia: row.og_media_id ? (map.get(Number(row.og_media_id)) ?? null) : null,
  };
}

function validateContent(input) {
  const { content, errors: problems } = sanitizeContent(input);
  if (problems.length) throw errors.invalid(problems[0], { problems });
  return content;
}

async function isDirty(conn, page, title, contentJson) {
  if (page.published_revision_id === null) return true;
  const rev = await queryOne('SELECT title, content_json FROM content_revisions WHERE id = ?', [page.published_revision_id], conn);
  return !rev || rev.title !== title || rev.content_json !== contentJson;
}

export async function createPage(req, { slug, title }) {
  const contentJson = JSON.stringify({
    sections: [{ id: 'header', type: 'page_header', visible: true, data: { eyebrow: '', heading: title, intro: '' } }],
  });
  const result = await query('INSERT INTO pages (slug, title, draft_json, draft_dirty, draft_updated_by, draft_updated_at) VALUES (?,?,?,1,?,UTC_TIMESTAMP())', [
    slug,
    title,
    contentJson,
    req.user.id,
  ]);
  await audit(req, 'page.create', 'page', result.insertId, { slug, title });
  return Number(result.insertId);
}

export async function saveDraft(req, id, { title, content }) {
  const clean = validateContent(content);
  await assertMediaExists(collectMediaIds(clean));
  const contentJson = JSON.stringify(clean);
  await withTransaction(async (conn) => {
    const page = await queryOne('SELECT * FROM pages WHERE id = ? FOR UPDATE', [id], conn);
    if (!page) throw errors.notFound('Page not found.');
    const dirty = await isDirty(conn, page, title, contentJson);
    await query(
      'UPDATE pages SET title = ?, draft_json = ?, draft_dirty = ?, draft_updated_by = ?, draft_updated_at = UTC_TIMESTAMP() WHERE id = ?',
      [title, contentJson, dirty ? 1 : 0, req.user.id, id],
      conn,
    );
    await audit(req, 'page.draft_save', 'page', id, { slug: page.slug, sections: clean.sections.length }, conn);
  });
  // Drafts are never public, so the public cache is left untouched.
}

// Atomically promotes the current draft to a new immutable published revision.
export async function publishPage(req, id, note = '', scheduledAt = null) {
  const revisionId = await withTransaction(async (conn) => {
    const page = await queryOne('SELECT * FROM pages WHERE id = ? FOR UPDATE', [id], conn);
    if (!page) throw errors.notFound('Page not found.');
    if (scheduledAt && (!page.category || page.slug === 'home')) throw errors.invalid('Only articles with a blog category can be scheduled.');
    if (scheduledAt && new Date(scheduledAt).getTime() <= Date.now()) throw errors.invalid('Choose a future publication date.');
    const clean = validateContent(JSON.parse(page.draft_json));
    if (!clean.sections.some((s) => s.visible)) throw errors.invalid('A page needs at least one visible section before it can be published.');
    await assertMediaExists(collectMediaIds(clean), conn);
    const contentJson = JSON.stringify(clean);
    const result = await query(
      "INSERT INTO content_revisions (page_id, kind, title, note, content_json, created_by) VALUES (?, 'publish', ?, ?, ?, ?)",
      [id, page.title, String(note).slice(0, 255), contentJson, req.user.id],
      conn,
    );
    await query(
      'UPDATE pages SET draft_json = ?, draft_dirty = 0, published_revision_id = ?, published_at = COALESCE(?, UTC_TIMESTAMP()) WHERE id = ?',
      [contentJson, result.insertId, scheduledAt ? new Date(scheduledAt) : null, id],
      conn,
    );
    await audit(req, scheduledAt ? 'page.schedule' : 'page.publish', 'page', id, { slug: page.slug, revisionId: Number(result.insertId), note, scheduledAt }, conn);
    return Number(result.insertId);
  });
  cache.invalidate();
  return revisionId;
}

export async function scheduleArticles(req, firstId = null, days = 2) {
  const result = await withTransaction(async conn => {
    const rows = await query("SELECT id, published_at FROM pages WHERE category <> '' AND published_revision_id IS NOT NULL AND slug <> 'home' ORDER BY COALESCE(published_at, created_at), id FOR UPDATE", [], conn);
    if (firstId && !rows.some(p=>Number(p.id)===firstId)) throw errors.invalid('Choose an article with a published revision.');
    const ordered = firstId ? [...rows.filter(p=>Number(p.id)===firstId), ...rows.filter(p=>Number(p.id)!==firstId)] : rows;
    const now = new Date();
    for (const [index, row] of ordered.entries()) {
      await query('UPDATE pages SET published_at = ? WHERE id = ?', [index === 0 && row.published_at && new Date(row.published_at) <= now ? row.published_at : publicationTime(now,index,days), row.id], conn);
    }
    await audit(req, 'article.schedule_batch', 'site', 'articles', { firstId: Number(ordered[0]?.id) || null, days, count: ordered.length }, conn);
    return {count:ordered.length};
  });
  cache.invalidate();
  return result;
}

export async function unpublishPage(req, id) {
  await withTransaction(async (conn) => {
    const page = await queryOne('SELECT * FROM pages WHERE id = ? FOR UPDATE', [id], conn);
    if (!page) throw errors.notFound('Page not found.');
    if (page.slug === 'home') throw errors.conflict('The homepage cannot be unpublished. Use maintenance mode in Settings instead.');
    await query('UPDATE pages SET published_revision_id = NULL, published_at = NULL, draft_dirty = 1 WHERE id = ?', [id], conn);
    await audit(req, 'page.unpublish', 'page', id, { slug: page.slug }, conn);
  });
  cache.invalidate();
}

export async function listRevisions(pageId) {
  const rows = await query(
    `SELECT r.id, r.kind, r.title, r.note, r.created_at, u.email AS author_email, u.name AS author_name
       FROM content_revisions r LEFT JOIN admin_users u ON u.id = r.created_by
      WHERE r.page_id = ? ORDER BY r.id DESC LIMIT 100`,
    [pageId],
  );
  const page = await queryOne('SELECT published_revision_id, published_at FROM pages WHERE id = ?', [pageId]);
  if (!page) throw errors.notFound('Page not found.');
  return rows.map((r) => ({
    id: Number(r.id),
    kind: r.kind,
    title: r.title,
    note: r.note,
    createdAt: iso(r.created_at),
    author: r.author_name || r.author_email || 'System',
    isPublished: Number(page.published_revision_id) === Number(r.id) && publicationStatus(page.published_revision_id,page.published_at)==='published',
    isScheduled: Number(page.published_revision_id) === Number(r.id) && publicationStatus(page.published_revision_id,page.published_at)==='scheduled',
  }));
}

// Rollback: re-publishes an earlier revision as a NEW revision (history stays linear and auditable)
// or, with target = 'draft', only loads it into the working draft.
export async function rollbackPage(req, id, revisionId, target = 'published') {
  const result = await withTransaction(async (conn) => {
    const page = await queryOne('SELECT * FROM pages WHERE id = ? FOR UPDATE', [id], conn);
    if (!page) throw errors.notFound('Page not found.');
    const rev = await queryOne('SELECT * FROM content_revisions WHERE id = ? AND page_id = ?', [revisionId, id], conn);
    if (!rev) throw errors.notFound('Revision not found.');
    const clean = validateContent(JSON.parse(rev.content_json));
    const contentJson = JSON.stringify(clean);
    if (target === 'draft') {
      const dirty = await isDirty(conn, page, rev.title, contentJson);
      await query(
        'UPDATE pages SET title = ?, draft_json = ?, draft_dirty = ?, draft_updated_by = ?, draft_updated_at = UTC_TIMESTAMP() WHERE id = ?',
        [rev.title, contentJson, dirty ? 1 : 0, req.user.id, id],
        conn,
      );
      await audit(req, 'page.restore_to_draft', 'page', id, { slug: page.slug, fromRevisionId: revisionId }, conn);
      return { revisionId: null };
    }
    const inserted = await query(
      "INSERT INTO content_revisions (page_id, kind, title, note, content_json, created_by) VALUES (?, 'rollback', ?, ?, ?, ?)",
      [id, rev.title, `Rolled back to revision #${revisionId}`, contentJson, req.user.id],
      conn,
    );
    await query(
      'UPDATE pages SET title = ?, draft_json = ?, draft_dirty = 0, draft_updated_by = ?, draft_updated_at = UTC_TIMESTAMP(), published_revision_id = ?, published_at = UTC_TIMESTAMP() WHERE id = ?',
      [rev.title, contentJson, req.user.id, inserted.insertId, id],
      conn,
    );
    await audit(req, 'page.rollback', 'page', id, { slug: page.slug, fromRevisionId: revisionId, newRevisionId: Number(inserted.insertId) }, conn);
    return { revisionId: Number(inserted.insertId) };
  });
  if (target !== 'draft') cache.invalidate();
  return result;
}

export async function deletePage(req, id) {
  const page = await queryOne('SELECT id, slug, title, is_system FROM pages WHERE id = ?', [id]);
  if (!page) throw errors.notFound('Page not found.');
  if (page.is_system) throw errors.conflict('Built-in pages cannot be deleted. Unpublish the page instead.');
  await withTransaction(async (conn) => {
    await query('UPDATE pages SET published_revision_id = NULL WHERE id = ?', [id], conn);
    await query('DELETE FROM pages WHERE id = ?', [id], conn);
    await audit(req, 'page.delete', 'page', id, { slug: page.slug, title: page.title }, conn);
  });
  cache.invalidate();
}

// Preview payload: the draft (or unsaved editor content) rendered against the live site data.
// Only ever returned from an authenticated, no-store admin endpoint.
export async function buildPreview(id, contentOverride = null, titleOverride = null) {
  const row = await queryOne('SELECT * FROM pages WHERE id = ?', [id]);
  if (!row) throw errors.notFound('Page not found.');
  const content = contentOverride ? validateContent(contentOverride) : JSON.parse(row.draft_json);
  return {
    site: await getSite(),
    route: {
      kind: 'page',
      page: {
        slug: row.slug,
        title: titleOverride || row.title,
        category: row.category,
        metaTitle: row.meta_title,
        metaDescription: row.meta_description,
        canonicalUrl: '',
        noindex: true,
        ogImage: '',
        publishedAt: null,
        sections: await resolveSections(content),
      },
    },
  };
}
