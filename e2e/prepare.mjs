// Rebuilds the e2e database (drop tables → migrate → seed) and creates one account per role.
// Runs as part of the Playwright webServer command, with the e2e environment already set.
import fs from 'node:fs/promises';
import { config } from '../server/src/config.js';
import { closePool, createAdminConnection, query } from '../server/src/db.js';
import { migrate } from '../server/src/cli/migrate.js';
import { seed } from '../server/src/cli/seed.js';
import { hashPassword } from '../server/src/lib/security.js';
import { ACCOUNTS, PASSWORD } from './accounts.mjs';

if (!/e2e|test/i.test(config.db.database)) throw new Error(`Refusing to reset database "${config.db.database}".`);
const conn = await createAdminConnection();
const [tables] = await conn.query('SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ?', [config.db.database]);
await conn.query('SET FOREIGN_KEY_CHECKS = 0');
for (const t of tables) await conn.query(`DROP TABLE IF EXISTS \`${t.name}\``);
await conn.query('SET FOREIGN_KEY_CHECKS = 1');
await conn.end();
await fs.rm(config.uploads.dir, { recursive: true, force: true });
await fs.mkdir(config.uploads.dir, { recursive: true });

await migrate({ log: () => {} });
await seed({ log: () => {} });
const hash = await hashPassword(PASSWORD);
for (const [role, email] of Object.entries(ACCOUNTS)) {
  await query('INSERT INTO admin_users (email, name, password_hash, role, active) VALUES (?,?,?,?,1)', [email, `E2E ${role}`, hash, role]);
}
await closePool();
console.log(`e2e database "${config.db.database}" is ready`);
