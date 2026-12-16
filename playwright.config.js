import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against the PRODUCTION build (real SSR, real CSP) and a dedicated
// MariaDB database (E2E_DB_NAME, default "sikandar_e2e") that is rebuilt before every run.
// Run `npm run build` first.
const PORT = Number(process.env.E2E_PORT || 3200);
export const BASE_URL = `http://127.0.0.1:${PORT}`;

export const E2E_ENV = {
  NODE_ENV: 'production',
  SSR_USE_DIST: '1',
  PORT: String(PORT),
  HOST: '127.0.0.1',
  APP_BASE_URL: BASE_URL,
  COOKIE_SECURE: 'false', // plain http on localhost only
  DB_NAME: process.env.E2E_DB_NAME || 'sikandar_e2e',
  UPLOAD_DIR: 'storage/e2e-uploads',
  IP_HASH_SALT: 'e2e-salt-e2e-salt-e2e-salt',
  QUOTE_RATE_LIMIT_MAX: '200',
  LOGIN_RATE_LIMIT_MAX: '500',
  SMTP_HOST: '',
};

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.js',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: { baseURL: BASE_URL, trace: 'off', screenshot: 'only-on-failure', video: 'off' },
  webServer: {
    command: 'node e2e/prepare.mjs && node server/src/index.js',
    url: `${BASE_URL}/api/health`,
    env: E2E_ENV,
    reuseExistingServer: false,
    timeout: 180_000,
    stdout: 'pipe',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: '**/public.spec.js' },
  ],
});
