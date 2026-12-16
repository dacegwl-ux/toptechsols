// Restores a database backup created by `npm run backup`.
//   npm run restore -- storage/backups/db-NAME-STAMP.sql.gz --yes
//   npm run restore -- <file> --database scratch_db --yes     (restore test into another database)
//   npm run restore -- <file> --media storage/backups/media-STAMP.tar.gz --yes
// This overwrites the target database. It refuses to run without --yes.
import { spawn } from 'node:child_process';
import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createGunzip } from 'node:zlib';
import { config } from '../config.js';

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > -1 ? process.argv[i + 1] : null;
}

function run(child) {
  return new Promise((resolve, reject) => {
    let stderr = '';
    child.stderr?.on('data', (d) => (stderr += d));
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(stderr.trim() || `exited with code ${code}`))));
  });
}

async function main() {
  // Paths are resolved from the directory the command was typed in (npm runs scripts from /server).
  const fromCwd = (p) => path.resolve(process.env.INIT_CWD || process.cwd(), p);
  const file = process.argv[2] && !process.argv[2].startsWith('--') ? fromCwd(process.argv[2]) : null;
  if (!file) throw new Error('Usage: npm run restore -- <backup.sql.gz> [--database name] [--media media.tar.gz] --yes');
  await fs.access(file);
  const database = arg('--database') ?? config.db.database;
  if (!/^[A-Za-z0-9_]+$/.test(database)) throw new Error('Invalid database name.');
  if (!process.argv.includes('--yes')) throw new Error(`This will overwrite database "${database}". Re-run with --yes to confirm.`);

  const client = spawn('mariadb', [`--host=${config.db.host}`, `--port=${config.db.port}`, `--user=${config.db.user}`, '--default-character-set=utf8mb4', database], {
    env: { ...process.env, MYSQL_PWD: config.db.password },
    stdio: ['pipe', 'ignore', 'pipe'],
  });
  await Promise.all([run(client), pipeline(createReadStream(file), createGunzip(), client.stdin)]);
  console.log(`Database "${database}" restored from ${file}`);

  const media = arg('--media') ? fromCwd(arg('--media')) : null;
  if (media) {
    await fs.access(media);
    await fs.mkdir(config.uploads.dir, { recursive: true });
    await run(spawn('tar', ['-xzf', media, '-C', config.uploads.dir], { stdio: ['ignore', 'ignore', 'pipe'] }));
    console.log(`Media restored into ${config.uploads.dir}`);
  }
}

main().catch((err) => {
  console.error(`Restore failed: ${err.message}`);
  process.exitCode = 1;
});
