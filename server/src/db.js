import mysql from 'mysql2/promise';
import { config } from './config.js';

let pool;

function baseOptions() {
  return {
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    database: config.db.database,
    charset: 'utf8mb4',
    timezone: 'Z',
    supportBigNumbers: true,
    // JSON columns come back as text so stored documents can be compared byte-for-byte.
    jsonStrings: true,
    decimalNumbers: true,
    ssl: config.db.ssl ? { rejectUnauthorized: true } : undefined,
  };
}

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({ ...baseOptions(), waitForConnections: true, connectionLimit: config.db.poolSize, queueLimit: 0 });
    // All timestamps are stored and read as UTC.
    pool.pool.on('connection', (conn) => conn.query("SET time_zone = '+00:00', sql_mode = CONCAT(@@sql_mode, ',STRICT_ALL_TABLES')"));
  }
  return pool;
}

// Every query goes through a server-side prepared statement: values are never
// concatenated into SQL text. LIMIT/OFFSET values are passed as strings, which
// is what prepared statements expect for those positions.
export async function query(sql, params = [], conn = null) {
  const [rows] = await (conn ?? getPool()).execute(sql, params);
  return rows;
}

export async function queryOne(sql, params = [], conn = null) {
  const rows = await query(sql, params, conn);
  return rows[0] ?? null;
}

export async function withTransaction(fn) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

// Dedicated connection for migrations (multi-statement files, DDL).
export async function createAdminConnection({ withDatabase = true } = {}) {
  const opts = { ...baseOptions(), multipleStatements: true };
  if (!withDatabase) delete opts.database;
  const conn = await mysql.createConnection(opts);
  await conn.query("SET time_zone = '+00:00'");
  return conn;
}

export const placeholders = (n) => Array.from({ length: n }, () => '?').join(',');

export async function closePool() {
  if (pool) {
    const p = pool;
    pool = null;
    await p.end();
  }
}
