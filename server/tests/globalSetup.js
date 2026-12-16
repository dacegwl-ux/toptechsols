import fs from 'node:fs/promises';
import path from 'node:path';
import { TEST_ENV } from '../vitest.config.js';

// Rebuilds the test database from scratch: drop every table, run all migrations, run the seed.
// This also proves that migrations + seed work on an empty database.
export default async function setup() {
  Object.assign(process.env, TEST_ENV);
  const { config } = await import('../src/config.js');
  if (!/test/i.test(config.db.database)) throw new Error(`Refusing to reset database "${config.db.database}": the test database name must contain "test".`);
  const { createAdminConnection, closePool } = await import('../src/db.js');
  const conn = await createAdminConnection();
  const [tables] = await conn.query('SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ?', [config.db.database]);
  await conn.query('SET FOREIGN_KEY_CHECKS = 0');
  for (const t of tables) await conn.query(`DROP TABLE IF EXISTS \`${t.name}\``);
  await conn.query('SET FOREIGN_KEY_CHECKS = 1');
  await conn.end();
  await fs.rm(config.uploads.dir, { recursive: true, force: true });
  await fs.mkdir(config.uploads.dir, { recursive: true });

  const { migrate } = await import('../src/cli/migrate.js');
  const { seed } = await import('../src/cli/seed.js');
  await migrate({ log: () => {} });
  await seed({ log: () => {} });
  await closePool();

  return async () => {
    await fs.rm(config.uploads.dir, { recursive: true, force: true });
    await fs.rm(path.resolve(config.backupDir), { recursive: true, force: true });
  };
}
