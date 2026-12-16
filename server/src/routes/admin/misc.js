import { indexNowKey } from '../../../../shared/technicalSeo.js';
import { Router } from 'express';
import { query, queryOne } from '../../db.js';
import { ok, pageMeta, pagination } from '../../lib/http.js';
import { requirePermission } from '../../middleware/auth.js';
import { getAllSettings } from '../../services/settings.js';
import { listSitemapEntries } from '../../services/content.js';
import { can } from '../../../../shared/permissions.js';
import { QUOTE_STATUSES } from '../../../../shared/constants.js';
import { pagePath } from '../../../../shared/routes.js';

// Dashboard: every number is read from the database at request time. Each role only receives
// the figures it is allowed to see.
export function dashboardRouter() {
  const router = Router();
  router.get('/', requirePermission('dashboard:read'), async (req, res) => {
    const out = { generatedAt: new Date().toISOString() };

    if (can(req.user.role, 'quotes:read')) {
      const byStatusRows = await query('SELECT status, COUNT(*) AS n FROM quote_requests WHERE deleted_at IS NULL GROUP BY status');
      const byStatus = Object.fromEntries(QUOTE_STATUSES.map((s) => [s, 0]));
      for (const r of byStatusRows) byStatus[r.status] = Number(r.n);
      const perDayRows = await query(
        `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS n
           FROM quote_requests
          WHERE deleted_at IS NULL AND status <> 'spam' AND created_at >= (UTC_DATE() - INTERVAL 29 DAY)
          GROUP BY day`,
      );
      const counts = new Map(perDayRows.map((r) => [r.day, Number(r.n)]));
      const perDay = [];
      const today = new Date();
      for (let i = 29; i >= 0; i -= 1) {
        const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
        const key = d.toISOString().slice(0, 10);
        perDay.push({ day: key, count: counts.get(key) ?? 0 });
      }
      const recent = await query(
        "SELECT id, full_name, project_type, status, created_at FROM quote_requests WHERE deleted_at IS NULL AND status <> 'spam' ORDER BY created_at DESC, id DESC LIMIT 6",
      );
      out.quotes = {
        total: Object.entries(byStatus).reduce((sum, [status, n]) => (status === 'spam' ? sum : sum + n), 0),
        byStatus,
        perDay,
        recent: recent.map((q) => ({ id: Number(q.id), fullName: q.full_name, projectType: q.project_type, status: q.status, createdAt: q.created_at })),
      };
    }

    if (can(req.user.role, 'content:read')) {
      const pages = await queryOne(
        'SELECT COUNT(*) AS total, COALESCE(SUM(published_revision_id IS NOT NULL AND (published_at IS NULL OR published_at <= UTC_TIMESTAMP())), 0) AS published, COALESCE(SUM(draft_dirty = 1), 0) AS dirty FROM pages',
      );
      const articles = await queryOne("SELECT COUNT(*) AS total, COALESCE(SUM(published_revision_id IS NOT NULL AND published_at > UTC_TIMESTAMP()),0) AS scheduled, COALESCE(SUM(published_revision_id IS NOT NULL AND (published_at IS NULL OR published_at <= UTC_TIMESTAMP())),0) AS published FROM pages WHERE category <> '' AND slug <> 'home'");
      const projects = await queryOne("SELECT COUNT(*) AS total, COALESCE(SUM(status = 'published'), 0) AS published FROM projects");
      const services = await queryOne("SELECT COUNT(*) AS total, COALESCE(SUM(status = 'published'), 0) AS published FROM services");
      const faqs = await queryOne("SELECT COUNT(*) AS total, COALESCE(SUM(status = 'published'), 0) AS published FROM faqs");
      const media = await queryOne('SELECT COUNT(*) AS total FROM media_assets WHERE deleted_at IS NULL');
      const drafts = await query('SELECT id, title, slug, draft_updated_at FROM pages WHERE draft_dirty = 1 ORDER BY draft_updated_at DESC LIMIT 8');
      out.content = {
        articles: {total:Number(articles.total),scheduled:Number(articles.scheduled),published:Number(articles.published)},
        pages: { total: Number(pages.total), published: Number(pages.published), withDraftChanges: Number(pages.dirty) },
        projects: { total: Number(projects.total), published: Number(projects.published) },
        services: { total: Number(services.total), published: Number(services.published) },
        faqs: { total: Number(faqs.total), published: Number(faqs.published) },
        media: { total: Number(media.total) },
        draftPages: drafts.map((p) => ({ id: Number(p.id), title: p.title, slug: p.slug, draftUpdatedAt: p.draft_updated_at })),
      };
    }
    ok(res, out);
  });
  return router;
}

export function auditRouter() {
  const router = Router();
  router.get('/', requirePermission('audit:read'), async (req, res) => {
    const pg = pagination(req.query, { defaultSize: 50, maxSize: 200 });
    const where = ['1 = 1'];
    const values = [];
    if (typeof req.query.resourceType === 'string' && /^[a-z_]{1,40}$/.test(req.query.resourceType)) {
      where.push('resource_type = ?');
      values.push(req.query.resourceType);
    }
    if (typeof req.query.action === 'string' && /^[a-z_.]{1,60}$/.test(req.query.action)) {
      where.push('action LIKE ?');
      values.push(`${req.query.action}%`);
    }
    if (/^\d+$/.test(String(req.query.actorId ?? ''))) {
      where.push('actor_id = ?');
      values.push(Number(req.query.actorId));
    }
    const total = Number((await queryOne(`SELECT COUNT(*) AS n FROM audit_events WHERE ${where.join(' AND ')}`, values)).n);
    const rows = await query(`SELECT * FROM audit_events WHERE ${where.join(' AND ')} ORDER BY id DESC LIMIT ? OFFSET ?`, [...values, String(pg.pageSize), String(pg.offset)]);
    ok(
      res,
      rows.map((r) => ({
        id: Number(r.id),
        actorId: r.actor_id === null ? null : Number(r.actor_id),
        actor: r.actor_email || 'System / signed out',
        action: r.action,
        resourceType: r.resource_type,
        resourceId: r.resource_id,
        detail: r.detail_json ? JSON.parse(r.detail_json) : null,
        createdAt: r.created_at,
      })),
      pageMeta(pg, total),
    );
  });
  return router;
}

// SEO overview: every public URL with the metadata that will be served, for snippet previews.
export function seoRouter() {
  const router = Router();
  router.get('/overview', requirePermission('content:read'), async (req, res) => {
    const settings = await getAllSettings();
    const pages = await query('SELECT id, slug, title, meta_title, meta_description, canonical_url, noindex, published_revision_id, published_at FROM pages ORDER BY is_system DESC, id');
    const projects = await query('SELECT id, slug, name, category, summary, meta_title, meta_description, noindex, status FROM projects ORDER BY sort_order, id');
    const services = await query('SELECT id, slug, title, summary, meta_title, meta_description, noindex, status FROM services ORDER BY sort_order, id');
    const sitemap = await listSitemapEntries();
    const inSitemap = new Set(sitemap.map((e) => e.path));
    ok(res, {
      baseUrl: settings.seo.baseUrl,
      robotsPolicy: settings.seo.robotsPolicy,
      titleTemplate: settings.seo.titleTemplate,
      defaultTitle: settings.seo.defaultTitle,
      defaultDescription: settings.seo.defaultDescription,
      entries: [
        ...pages.map((p) => ({
          type: 'page',
          id: Number(p.id),
          path: pagePath(p.slug),
          name: p.title,
          metaTitle: p.meta_title,
          metaDescription: p.meta_description,
          canonicalUrl: p.canonical_url,
          noindex: Boolean(p.noindex),
          published: p.published_revision_id !== null && (!p.published_at || new Date(p.published_at)<=new Date()),
          inSitemap: inSitemap.has(pagePath(p.slug)),
        })),
        ...projects.map((p) => ({
          type: 'project',
          id: Number(p.id),
          path: `/portfolio/${p.slug}`,
          name: p.name,
          metaTitle: p.meta_title,
          metaDescription: p.meta_description || p.summary,
          canonicalUrl: '',
          noindex: Boolean(p.noindex),
          published: p.status === 'published',
          inSitemap: inSitemap.has(`/portfolio/${p.slug}`),
        })),
        ...services.map((s) => ({
          type: 'service',
          id: Number(s.id),
          path: `/services/${s.slug}`,
          name: s.title,
          metaTitle: s.meta_title,
          metaDescription: s.meta_description || s.summary,
          canonicalUrl: '',
          noindex: Boolean(s.noindex),
          published: s.status === 'published',
          inSitemap: inSitemap.has(`/services/${s.slug}`),
        })),
      ],
      sitemapCount: sitemap.length,
      indexNowEnabled: settings.seo.indexNowEnabled === true,
      indexNowConfigured: Boolean(indexNowKey(process.env.INDEXNOW_KEY)),
    });
  });
  return router;
}
