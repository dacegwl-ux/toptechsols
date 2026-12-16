// Creates a timestamped backup of the database (gzip SQL dump) and of the uploaded media (tar.gz).
//   npm run backup
// The database password is passed through the environment of the child process, never on the command line.
import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { config } from '../config.js';

async function which(candidates) {
  for (const bin of candidates) {
    const found = await new Promise((resolve) => {
      const p = spawn('which', [bin]);
      p.on('close', (code) => resolve(code === 0));
      p.on('error', () => resolve(false));
    });
    if (found) return bin;
  }
  throw new Error(`None of these programs were found on PATH: ${candidates.join(', ')}`);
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
  await fs.mkdir(config.backupDir, { recursive: true, mode: 0o700 });
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');

  const dumpBin = await which(['mariadb-dump', 'mysqldump']);
  const dbFile = path.join(config.backupDir, `db-${config.db.database}-${stamp}.sql.gz`);
  const dump = spawn(
    dumpBin,
    [
      '--single-transaction',
      '--routines',
      '--triggers',
      '--default-character-set=utf8mb4',
      `--host=${config.db.host}`,
      `--port=${config.db.port}`,
      `--user=${config.db.user}`,
      config.db.database,
    ],
    { env: { ...process.env, MYSQL_PWD: config.db.password }, stdio: ['ignore', 'pipe', 'pipe'] },
  );
  await Promise.all([run(dump), pipeline(dump.stdout, createGzip(), createWriteStream(dbFile, { mode: 0o600 }))]);
  console.log(`Database backup written to ${dbFile}`);

  const mediaFile = path.join(config.backupDir, `media-${stamp}.tar.gz`);
  await fs.mkdir(config.uploads.dir, { recursive: true });
  await run(spawn('tar', ['-czf', mediaFile, '-C', config.uploads.dir, '.'], { stdio: ['ignore', 'ignore', 'pipe'] }));
  await fs.chmod(mediaFile, 0o600);
  console.log(`Media backup written to ${mediaFile}`);
  console.log('Copy both files to storage outside this server, and test a restore regularly (see docs/BACKUP_RESTORE.md).');
}

main().catch((err) => {
  console.error(`Backup failed: ${err.message}`);
  process.exitCode = 1;
});
