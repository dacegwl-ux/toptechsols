// Production entry point for managed Node.js hosting (for example Hostinger "Node.js web app"),
// where you cannot easily run one-off commands. On every start it:
//   1. applies pending database migrations (safe to repeat),
//   2. inserts the approved starting content where nothing exists yet (never overwrites),
//   3. creates the first super admin from ADMIN_EMAIL / ADMIN_PASSWORD — ONLY if no admin user exists yet,
//   (the web server is started first, then steps 1–3 run).
// NODE_ENV defaults to "production" here, so it does not need to be set in the hosting panel
// (setting it there can make the build skip the build tools it needs).
process.env.NODE_ENV ||= 'production';
process.env.HOST ||= '0.0.0.0';

// No top-level await: Hostinger's LiteSpeed runner (lsnode.js) loads this file with require(),
// which Node refuses for modules that use top-level await (ERR_REQUIRE_ASYNC_MODULE).
let logger = console;

async function main() {
  logger = (await import('./src/lib/logger.js')).logger;

  // Start listening first: some hosts (Hostinger) require listen() within a few seconds of start-up.
  await import('./src/index.js');

  // Then bring the database up to date. Until this finishes (about 15 s on the very first start,
  // under 1 s afterwards) pages may briefly show an error; the cache is cleared when it completes.
  try {
    const { migrate } = await import('./src/cli/migrate.js');
    const { seed } = await import('./src/cli/seed.js');
    await migrate({ log: (message) => logger.info('migrate', { message }) });
    const { queryOne } = await import('./src/db.js');
    const existingManaged = await queryOne("SELECT name FROM content_upgrades WHERE name='2026-12-managed-redesign-and-blog-schedule-v1'");
    if (!existingManaged && !(await queryOne("SELECT id FROM pages WHERE slug='home'"))) await seed({ log: (message) => logger.info('seed', { message }) });
    const { runUpgrades } = await import('./src/cli/upgrades.js');
    await runUpgrades({ log: (message) => logger.info('upgrade', { message }) });
    const { placeArticleCovers } = await import('./src/cli/article-covers.js');
    await placeArticleCovers({ log: (message) => logger.info('upgrade', { message }) });
    await ensureInitialAdmin();
    (await import('./src/lib/cache.js')).cache.invalidate();
    logger.info('startup_complete');
  } catch (err) {
    logger.error('startup_failed', { message: err.message, code: err.code });
  }
}

main().catch((err) => {
  console.error('startup_crashed', err);
  process.exitCode = 1;
});

async function ensureInitialAdmin() {
  const { query, queryOne } = await import('./src/db.js');
  const existing = await queryOne('SELECT COUNT(*) AS n FROM admin_users');
  if (Number(existing.n) > 0) {
    if (process.env.ADMIN_PASSWORD) logger.warn('initial_admin_skipped', { message: 'An admin already exists. Remove ADMIN_PASSWORD from the environment.' });
    return;
  }
  const email = String(process.env.ADMIN_EMAIL ?? '')
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!email || !password) {
    logger.warn('no_admin_yet', { message: 'No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD and restart to create the first super admin.' });
    return;
  }
  const { hashPassword, passwordProblems } = await import('./src/lib/security.js');
  const problems = passwordProblems(password);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || problems.length) {
    logger.error('initial_admin_invalid', { message: `ADMIN_EMAIL must be valid and ADMIN_PASSWORD strong. ${problems.join(' ')}` });
    return;
  }
  const result = await query("INSERT INTO admin_users (email, name, password_hash, role, active, password_changed_at) VALUES (?,?,?,'super_admin',1,UTC_TIMESTAMP())", [
    email,
    String(process.env.ADMIN_NAME ?? '')
      .trim()
      .slice(0, 150),
    await hashPassword(password),
  ]);
  await query("INSERT INTO audit_events (actor_id, actor_email, action, resource_type, resource_id) VALUES (NULL, 'startup', 'user.startup_create', 'user', ?)", [
    String(result.insertId),
  ]);
  logger.info('initial_admin_created', { email, message: 'First super admin created. Now remove ADMIN_PASSWORD from the environment.' });
}
