import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import express from 'express';
import { config } from './config.js';
import { cache } from './lib/cache.js';
import { logger } from './lib/logger.js';
import { getSite, resolveRouteData, getActiveRedirects } from './services/content.js';
import { getSetting } from './services/settings.js';
import { buildHead, renderHeadToString } from '../../shared/seo.js';
import { finalRedirect } from '../../shared/serviceArchitecture.js';
import { normalizePath } from '../../shared/routes.js';
import { themeToCss } from '../../shared/contrast.js';

// Server-side rendering for every public route.
//  - Production: renders with the built server bundle (client/dist/server) into the built HTML template.
//  - Development: Vite runs in middleware mode, so the same code path is exercised with hot reload.
// Rendered HTML is cached in memory and dropped on every publish (cache.invalidate()).

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const LINE_SEPARATORS = new RegExp(`[${String.fromCharCode(0x2028)}${String.fromCharCode(0x2029)}]`, 'g');
// Safe to embed in HTML: "<" cannot close the script element and JS line separators are escaped.
const jsonForHtml = (value) =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(LINE_SEPARATORS, (c) => `\\u${c.charCodeAt(0).toString(16)}`);

function fill(template, { head, html, data, theme }) {
  return template
    .replace('<!--app-head-->', () => head)
    .replace('<!--app-theme-->', () => (theme ? `<style data-theme>${theme}</style>` : ''))
    .replace('<!--app-html-->', () => html)
    .replace('<!--app-data-->', () => (data ? `<script type="application/json" id="app-data">${jsonForHtml(data)}</script>` : ''));
}

function maintenancePage(message) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Temporarily unavailable</title>
<style>body{margin:0;min-height:100svh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#EAF5FF;color:#0B1F3A;padding:1.5rem}main{max-width:32rem;text-align:center}h1{font-size:1.75rem;margin:0 0 .75rem}p{line-height:1.6;margin:0}</style></head>
<body><main><h1>We’ll be back soon</h1><p>${esc(message || 'The website is temporarily unavailable while we make some updates. Please check back shortly.')}</p></main></body></html>`;
}

export async function mountSsr(app) {
  const useDist = config.isProd || process.env.SSR_USE_DIST === '1';
  let vite = null;
  let prodTemplate = null;
  let prodRender = null;

  if (useDist) {
    try {
      prodTemplate = await fs.readFile(path.join(config.paths.clientDist, 'index.html'), 'utf8');
      ({ render: prodRender } = await import(pathToFileURL(path.join(config.paths.serverDist, 'entry-server.js')).href));
    } catch (err) {
      // No production build (client/dist). Keep the server up — hosts such as Hostinger restart an app
      // that never calls listen() — and show a maintenance page until a build is deployed.
      logger.error('client_build_missing', { message: `${err.message}. Run "npm run build" (build command on Hostinger: npm ci --include=dev && npm run build).` });
      app.use((req, res, next) => (req.path.startsWith('/api/') ? next() : res.status(503).set('Retry-After', '120').type('html').send(maintenancePage())));
      return { close: async () => {} };
    }
    // Fingerprinted build assets: cache for a year. Other static files (favicon etc.): one hour.
    app.use('/assets', express.static(path.join(config.paths.clientDist, 'assets'), { immutable: true, maxAge: '365d', index: false, fallthrough: false }));
    app.use(express.static(config.paths.clientDist, { index: false, maxAge: '7d' }));
  } else {
    const { createServer } = await import('vite');
    vite = await createServer({ root: config.paths.clientRoot, server: { middlewareMode: true }, appType: 'custom' });
    app.use(vite.middlewares);
  }

  async function load(url) {
    if (useDist) return { template: prodTemplate, render: prodRender };
    const raw = await fs.readFile(path.join(config.paths.clientRoot, 'index.html'), 'utf8');
    const template = await vite.transformIndexHtml(url, raw);
    const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
    return { template, render };
  }

  app.get('/{*path}', async (req, res, next) => {
    try {
      if (req.path.startsWith('/api/') || req.path.startsWith('/media/')) return next();
      const { template, render } = await load(req.originalUrl);

      // Admin: client-rendered shell only. Never indexed, never cached.
      if (req.path === '/admin' || req.path.startsWith('/admin/')) {
        res.set('Cache-Control', 'no-store');
        res.set('X-Robots-Tag', 'noindex, nofollow');
        return res
          .status(200)
          .type('html')
          .send(fill(template, { head: '<title>Admin</title>\n    <meta name="robots" content="noindex, nofollow">', html: '', data: null, theme: '' }));
      }

      const pathname = normalizePath(req.path);

      const redirect = finalRedirect(pathname, await getActiveRedirects());
      if (redirect === null) {
        res.set('Cache-Control', 'no-store');
        res.set('X-Robots-Tag', 'noindex');
        return res.status(404).type('text').send('Redirect destination unavailable.');
      }
      if (redirect) {
        res.set('Cache-Control', 'no-cache');
        const qs = req.originalUrl.includes('?') && !/[?#]/.test(redirect.to) ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
        return res.redirect(redirect.status, redirect.to + qs);
      }
      // One canonical form per URL: no trailing slash.
      if (pathname !== req.path) {
        const qs = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
        return res.redirect(301, pathname + qs);
      }

      const maintenance = await getSetting('maintenance');
      if (maintenance.enabled) {
        res.set('Cache-Control', 'no-store');
        res.set('Retry-After', '3600');
        res.set('X-Robots-Tag', 'noindex');
        return res.status(503).type('html').send(maintenancePage(maintenance.message));
      }

      const build = async () => {
        const site = await getSite();
        const route = await resolveRouteData(pathname,site);
        const head = buildHead({ site, route, path: pathname });
        const data = { site, route, path: pathname };
        const { html } = render(pathname, data);
        const extraHead = [];
        if (site.brand.favicon) extraHead.push(`<link rel="icon" href="${esc(site.brand.favicon.thumbUrl)}" data-head>`);
        else extraHead.push('<link rel="icon" href="/favicon.svg" type="image/svg+xml" data-head>');
        const page = fill(template, {
          head: [renderHeadToString(head), ...extraHead].join('\n    '),
          html,
          data,
          theme: themeToCss(site.theme),
        });
        return { page, status: route.kind === 'notfound' ? 404 : 200, noindex: head.robots.startsWith('noindex') };
      };
      // In development the template changes between requests, so nothing is cached.
      const result = useDist ? await cache.remember(`html:${pathname}`, build) : await build();

      res.set('Cache-Control', 'public, max-age=0, must-revalidate');
      if (result.noindex) res.set('X-Robots-Tag', 'noindex, nofollow');
      return res.status(result.status).type('html').send(result.page);
    } catch (err) {
      if (vite) vite.ssrFixStacktrace(err);
      return next(err);
    }
  });

  return { close: async () => vite?.close() };
}
