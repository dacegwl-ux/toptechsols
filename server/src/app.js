import { configuredIndexNowKey } from './services/indexnow.js';
import { draftsRouter } from './routes/admin/drafts.js';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import { config } from './config.js';
import { errors } from './lib/http.js';
import { apiNotFound, errorHandler } from './middleware/error.js';
import { createLimiters } from './middleware/rateLimit.js';
import { loadSession, noStore, requireAuth, requireCsrf, requireTrustedOrigin } from './middleware/auth.js';
import { publicRouter } from './routes/public.js';
import { quotesRouter } from './routes/quotes.js';
import { authRouter } from './routes/admin/auth.js';
import { usersRouter } from './routes/admin/users.js';
import { adminQuotesRouter } from './routes/admin/quotes.js';
import { contentRouter } from './routes/admin/content.js';
import { faqsRouter, navigationRouter, projectsRouter, redirectsRouter, servicesRouter, socialRouter, teamRouter, toolsRouter } from './routes/admin/collections.js';
import { mediaRouter } from './routes/admin/media.js';
import { settingsRouter } from './routes/admin/settings.js';
import { auditRouter, dashboardRouter, seoRouter } from './routes/admin/misc.js';
import { getSetting } from './services/settings.js';
import { buildLlmsTxt, buildRobotsTxt, buildSitemapXml } from './services/seo.js';

export async function createApp({ ssr = true, limits = {} } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.trustProxy);

  const limiters = createLimiters({
    quote: { windowMs: config.quoteRateLimit.windowMs, max: config.quoteRateLimit.max },
    login: { windowMs: 15 * 60_000, max: config.login.rateLimitMax },
    ...limits,
  });

  // Analytics is only allowed by the CSP when an ID is configured (and it only loads after consent).
  app.use(async (req, res, next) => {
    try {
      res.locals.analyticsId = (await getSetting('integrations')).analyticsId || '';
    } catch {
      res.locals.analyticsId = '';
    }
    next();
  });

  const ga = (host) => (req, res) => (res.locals.analyticsId ? host : "'self'");
  app.use(
    helmet({
      // The Vite dev server injects inline scripts, so the CSP is enforced outside development only.
      contentSecurityPolicy:
        config.env === 'development'
          ? false
          : {
              useDefaults: false,
              directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'", ga('https://www.googletagmanager.com')],
                styleSrc: ["'self'", "'unsafe-inline'"],
                imgSrc: ["'self'", 'data:', 'blob:', ga('https://www.google-analytics.com')],
                fontSrc: ["'self'"],
                connectSrc: ["'self'", ga('https://www.google-analytics.com'), ga('https://region1.google-analytics.com')],
                objectSrc: ["'none'"],
                baseUri: ["'self'"],
                formAction: ["'self'"],
                frameAncestors: ["'none'"],
                ...(config.session.secureCookie ? { upgradeInsecureRequests: [] } : {}),
              },
            },
      strictTransportSecurity: config.session.secureCookie ? { maxAge: 15552000, includeSubDomains: false } : false,
      crossOriginEmbedderPolicy: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );
  app.use((req, res, next) => {
    res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    next();
  });
  app.use(compression());

  // Uploaded media: generated filenames only, served as static files with defensive headers.
  app.use(
    '/media',
    express.static(config.uploads.dir, {
      dotfiles: 'deny',
      index: false,
      immutable: true,
      maxAge: '365d',
      fallthrough: true,
      setHeaders: (res) => {
        res.set('X-Content-Type-Options', 'nosniff');
        res.set('Content-Security-Policy', "default-src 'none'; sandbox");
        res.set('Cross-Origin-Resource-Policy', 'same-site');
      },
    }),
    (req, res) => res.status(404).type('text').send('Not found'),
  );

  // CORS: same-origin by default. Extra origins must be listed explicitly in CORS_ORIGINS.
  app.use('/api', (req, res, next) => {
    const origin = req.get('origin');
    if (origin && config.corsOrigins.includes(origin.replace(/\/+$/, ''))) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Access-Control-Allow-Credentials', 'true');
      res.set('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token, Idempotency-Key');
      res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.vary('Origin');
      if (req.method === 'OPTIONS') return res.status(204).end();
    }
    return next();
  });

  /* ------------------------------ Public API ------------------------------ */
  app.use(['/api/public', '/api/health'], limiters.publicApi);
  app.use('/api', publicRouter());
  app.use(['/api/quotes', '/api/leads', '/api/site-check'], express.json({ limit: '32kb' }), (req, res, next) => {
    if (req.method === 'POST' && !req.is('application/json')) return next(errors.badRequest('Send the request as application/json.'));
    return next();
  });
  app.use('/api', quotesRouter({ limiter: limiters.quote, siteCheckLimiter: limiters.siteCheck }));

  /* ------------------------------ Admin API ------------------------------- */
  // Order matters: no-store → rate limit → origin check → session → (auth routes) → auth + CSRF → RBAC per router.
  const admin = express.Router();
  admin.use(noStore, limiters.adminApi, requireTrustedOrigin, express.json({ limit: '2mb' }), loadSession);
  admin.use('/auth', authRouter({ limiters }));
  admin.use(requireAuth, requireCsrf);
  const content = contentRouter();
  admin.use('/dashboard', dashboardRouter());
  admin.use('/pages', content.pages);
  admin.use('/sections', content.sections);
  admin.use('/content', content.content);
  admin.use('/projects', projectsRouter());
  admin.use('/services', servicesRouter());
  admin.use('/draft-tools', draftsRouter());
  admin.use('/faqs', faqsRouter());
  admin.use('/tools', toolsRouter());
  admin.use('/team', teamRouter());
  admin.use('/navigation', navigationRouter());
  admin.use('/social-links', socialRouter());
  admin.use('/redirects', redirectsRouter());
  admin.use('/media', mediaRouter({ limiter: limiters.upload, bulkLimiter: limiters.bulkUpload }));
  admin.use('/quotes', adminQuotesRouter());
  admin.use('/users', usersRouter());
  admin.use('/settings', settingsRouter());
  admin.use('/seo', seoRouter());
  admin.use('/audit', auditRouter());
  app.use('/api/admin', admin);
  app.use('/api', apiNotFound);

  /* --------------------------- Crawler endpoints -------------------------- */
  // IndexNow ownership key is deliberately public, not an API credential.
  app.get(/^\/[A-Za-z0-9-]{8,128}\.txt$/, async (req,res,next)=>{
    const key=configuredIndexNowKey();
    if(!key || req.path!==`/${key}.txt` || !(await getSetting('seo')).indexNowEnabled)return next();
    res.set('Cache-Control','no-store');
    return res.type('text/plain').send(key);
  });
  app.get('/sitemap.xml', async (req, res) => {
    res.set('Cache-Control', 'public, max-age=0, must-revalidate');
    res.type('application/xml').send(await buildSitemapXml());
  });
  app.get('/robots.txt', async (req, res) => {
    res.set('Cache-Control', 'public, max-age=0, must-revalidate');
    res.type('text/plain').send(await buildRobotsTxt());
  });
  app.get('/llms.txt', async (req, res) => {
    const body = await buildLlmsTxt();
    if (!body) return res.status(404).type('text/plain').send('Not found');
    res.set('Cache-Control', 'public, max-age=0, must-revalidate');
    return res.type('text/plain').send(body);
  });

  let ssrHandle = null;
  if (ssr) {
    const { mountSsr } = await import('./ssr.js');
    ssrHandle = await mountSsr(app);
  }

  app.use(errorHandler);
  app.locals.close = async () => ssrHandle?.close();
  return app;
}
