// Versioned schema migrations.
//   node src/cli/migrate.js up       apply pending migrations (default)
//   node src/cli/migrate.js status   list applied / pending migrations
// Each .sql file in database/migrations is applied once, in filename order, and recorded
// with its checksum. MariaDB DDL is not transactional, so write migrations to be small.
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { config } from '../config.js';
import { createAdminConnection } from '../db.js';

export async function listMigrationFiles() {
  const files = (await fs.readdir(config.paths.migrations)).filter((f) => /^\d{3}_.+\.sql$/.test(f)).sort();
  return Promise.all(
    files.map(async (name) => {
      const sql = await fs.readFile(path.join(config.paths.migrations, name), 'utf8');
      return { name, sql, checksum: crypto.createHash('sha256').update(sql).digest('hex') };
    }),
  );
}

export async function migrate({ log = console.log } = {}) {
  const conn = await createAdminConnection();
  try {
    await conn.query(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
         name VARCHAR(190) NOT NULL PRIMARY KEY,
         checksum CHAR(64) NOT NULL,
         applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
       ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
    );
    const [rows] = await conn.query('SELECT name, checksum FROM schema_migrations');
    const applied = new Map(rows.map((r) => [r.name, r.checksum]));
    const files = await listMigrationFiles();
    let count = 0;
    for (const file of files) {
      if (applied.has(file.name)) {
        if (applied.get(file.name) !== file.checksum) {
          throw new Error(`Migration ${file.name} was changed after it was applied. Add a new migration instead of editing an old one.`);
        }
        continue;
      }
      log(`Applying ${file.name} …`);
      await conn.query(file.sql);
      await conn.execute('INSERT INTO schema_migrations (name, checksum) VALUES (?, ?)', [file.name, file.checksum]);
      count += 1;
    }
    log(count ? `Applied ${count} migration(s).` : 'Database schema is up to date.');
    return count;
  } finally {
    await conn.end();
  }
}

export async function status({ log = console.log } = {}) {
  const conn = await createAdminConnection();
  try {
    let applied = new Map();
    try {
      const [rows] = await conn.query('SELECT name, applied_at FROM schema_migrations');
      applied = new Map(rows.map((r) => [r.name, r.applied_at]));
    } catch {
      /* table not created yet */
    }
    for (const file of await listMigrationFiles()) {
      log(`${applied.has(file.name) ? 'applied ' : 'PENDING '} ${file.name}${applied.has(file.name) ? `  (${new Date(applied.get(file.name)).toISOString()})` : ''}`);
    }
  } finally {
    await conn.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const command = process.argv[2] ?? 'up';
  try {
    if (command === 'status') await status();
    else if (command === 'up') await migrate();
    else throw new Error(`Unknown command "${command}". Use "up" or "status".`);
  } catch (err) {
    console.error(`Migration failed: ${err.message}`);
    process.exitCode = 1;
  }
}
