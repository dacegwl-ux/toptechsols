import { Router } from 'express';
import { query } from '../db.js';
import { errors, ok } from '../lib/http.js';
import { getSite, resolveRouteData } from '../services/content.js';
import { getSetting } from '../services/settings.js';
import { isSlug, pagePath } from '../../../shared/routes.js';

export function publicRouter() {
  const router = Router();

  // Non-sensitive readiness probe.
  router.get('/health', async (req, res) => {
    let db = 'up';
    try {
      await query('SELECT 1');
    } catch {
      db = 'down';
    }
    res.set('Cache-Control', 'no-store');
    res.status(db === 'up' ? 200 : 503).json({ data: { status: db === 'up' ? 'ok' : 'degraded', db, time: new Date().toISOString() }, error: null, meta: null });
  });

  // Published content is public and revalidated on every request (ETag), so a publish is visible immediately.
  router.use('/public', async (req, res, next) => {
    res.set('Cache-Control', 'public, max-age=0, must-revalidate');
    const maintenance = await getSetting('maintenance');
    if (maintenance.enabled) {
      res.set('Retry-After', '3600');
      return res.status(503).json({ data: null, error: { code: 'maintenance', message: maintenance.message || 'The site is temporarily unavailable.' }, meta: null });
    }
    return next();
  });

  router.get('/public/site', async (req, res) => ok(res, await getSite()));

  router.get('/public/pages/:slug', async (req, res) => {
    const route = isSlug(req.params.slug) ? await resolveRouteData(pagePath(req.params.slug)) : null;
    if (route?.kind !== 'page') throw errors.notFound('Page not found.');
    ok(res, route);
  });

  router.get('/public/solutions/:slug', async (req, res) => {
    const route = isSlug(req.params.slug) ? await resolveRouteData(`/solutions/${req.params.slug}`) : null;
    if (route?.kind !== 'service') throw errors.notFound('Service not found.');
    ok(res, route);
  });

  router.get('/public/projects', async (req, res) => ok(res, (await getSite()).projects));

  router.get('/public/projects/:slug', async (req, res) => {
    const route = isSlug(req.params.slug) ? await resolveRouteData(`/portfolio/${req.params.slug}`) : null;
    const project = route?.project;
    if (!project) throw errors.notFound('Project not found.');
    ok(res, { kind: 'project', project });
  });

  router.get('/public/services/:slug', async (req, res) => {
    const route = isSlug(req.params.slug) ? await resolveRouteData(`/services/${req.params.slug}`) : null;
    const service = route?.service;
    if (!service) throw errors.notFound('Service not found.');
    ok(res, { kind: 'service', service });
  });

  return router;
}
