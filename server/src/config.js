import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(here, '../..');

// Real environment variables always win; .env is only a convenience for local use.
dotenv.config({ path: path.join(ROOT_DIR, '.env') });

const bool = (def) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? def : ['1', 'true', 'yes', 'on'].includes(v.toLowerCase())));
const int = (def, min, max) =>
  z
    .string()
    .optional()
    .transform((v) => (v === undefined || v === '' ? def : Number.parseInt(v, 10)))
    .pipe(z.number().int().min(min).max(max));

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: int(3000, 1, 65535),
  HOST: z.string().default('127.0.0.1'),
  APP_BASE_URL: z.string().url().default('http://localhost:3000'),
  TRUST_PROXY: z.string().default('loopback'),
  CORS_ORIGINS: z.string().default(''),

  DB_HOST: z.string().default('127.0.0.1'),
  DB_PORT: int(3306, 1, 65535),
  DB_USER: z.string().min(1, 'DB_USER is required'),
  DB_PASSWORD: z.string().default(''),
  DB_NAME: z.string().min(1, 'DB_NAME is required'),
  DB_SSL: bool(false),
  DB_POOL_SIZE: int(10, 1, 100),

  SESSION_COOKIE_NAME: z.string().default('sid'),
  SESSION_IDLE_MINUTES: int(30, 5, 240),
  SESSION_ABSOLUTE_HOURS: int(8, 1, 24),
  SESSION_ROTATE_MINUTES: int(15, 1, 240),
  COOKIE_SECURE: bool(undefined),
  LOGIN_MAX_FAILURES: int(5, 3, 20),
  LOGIN_LOCK_MINUTES: int(15, 1, 1440),
  LOGIN_RATE_LIMIT_MAX: int(10, 1, 10000),

  UPLOAD_DIR: z.string().default('storage/uploads'),
  MAX_UPLOAD_MB: int(8, 1, 25),
  MAX_IMAGE_PIXELS: int(40_000_000, 1_000_000, 100_000_000),
  BACKUP_DIR: z.string().default('storage/backups'),

  IP_HASH_SALT: z.string().default(''),
  QUOTE_RATE_LIMIT_MAX: int(5, 1, 1000),
  QUOTE_RATE_LIMIT_WINDOW_MINUTES: int(15, 1, 1440),

  SMTP_HOST: z.string().default(''),
  SMTP_PORT: int(587, 1, 65535),
  SMTP_SECURE: bool(false),
  SMTP_USER: z.string().default(''),
  SMTP_PASS: z.string().default(''),
  SMTP_FROM: z.string().default(''),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  // Never print values here: they may be secrets.
  throw new Error(`Invalid environment configuration:\n${lines}\nCopy .env.example to .env and fill in the values.`);
}
const env = parsed.data;
const isProd = env.NODE_ENV === 'production';

if (isProd && env.IP_HASH_SALT.length < 16) {
  throw new Error('IP_HASH_SALT must be set to a random string of at least 16 characters in production.');
}

const resolveDir = (p) => (path.isAbsolute(p) ? p : path.join(ROOT_DIR, p));

export const config = {
  env: env.NODE_ENV,
  isProd,
  isTest: env.NODE_ENV === 'test',
  port: env.PORT,
  host: env.HOST,
  baseUrl: env.APP_BASE_URL.replace(/\/+$/, ''),
  trustProxy: /^\d+$/.test(env.TRUST_PROXY) ? Number(env.TRUST_PROXY) : env.TRUST_PROXY === 'false' ? false : env.TRUST_PROXY,
  corsOrigins: env.CORS_ORIGINS.split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  db: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    ssl: env.DB_SSL,
    poolSize: env.DB_POOL_SIZE,
  },
  session: {
    cookieName: env.SESSION_COOKIE_NAME,
    idleMs: env.SESSION_IDLE_MINUTES * 60_000,
    absoluteMs: env.SESSION_ABSOLUTE_HOURS * 3_600_000,
    rotateMs: env.SESSION_ROTATE_MINUTES * 60_000,
    secureCookie: env.COOKIE_SECURE ?? isProd,
  },
  login: { maxFailures: env.LOGIN_MAX_FAILURES, lockMs: env.LOGIN_LOCK_MINUTES * 60_000, rateLimitMax: env.LOGIN_RATE_LIMIT_MAX },
  uploads: {
    dir: resolveDir(env.UPLOAD_DIR),
    maxBytes: env.MAX_UPLOAD_MB * 1024 * 1024,
    maxPixels: env.MAX_IMAGE_PIXELS,
  },
  backupDir: resolveDir(env.BACKUP_DIR),
  ipHashSalt: env.IP_HASH_SALT || 'dev-only-salt',
  quoteRateLimit: { max: env.QUOTE_RATE_LIMIT_MAX, windowMs: env.QUOTE_RATE_LIMIT_WINDOW_MINUTES * 60_000 },
  smtp: {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
    from: env.SMTP_FROM,
    enabled: Boolean(env.SMTP_HOST && env.SMTP_FROM),
  },
  paths: {
    root: ROOT_DIR,
    clientRoot: path.join(ROOT_DIR, 'client'),
    clientDist: path.join(ROOT_DIR, 'client/dist/client'),
    serverDist: path.join(ROOT_DIR, 'client/dist/server'),
    migrations: path.join(ROOT_DIR, 'database/migrations'),
    seeds: path.join(ROOT_DIR, 'database/seeds'),
  },
};

// Origins allowed to make state-changing requests (same-site by default).
export const allowedOrigins = new Set([config.baseUrl, ...config.corsOrigins]);
