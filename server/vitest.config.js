import { defineConfig } from 'vitest/config';

// API tests run against a REAL MariaDB database (DB_NAME is forced to the test database).
// They never touch the development or production database.
export const TEST_ENV = {
  NODE_ENV: 'test',
  DB_NAME: process.env.TEST_DB_NAME || 'sikandar_test',
  UPLOAD_DIR: 'storage/test-uploads',
  BACKUP_DIR: 'storage/test-backups',
  MAX_UPLOAD_MB: '2',
  APP_BASE_URL: 'http://localhost:3000',
  IP_HASH_SALT: 'test-salt-test-salt-test-salt',
  SMTP_HOST: '',
};

export default defineConfig({
  test: {
    environment: 'node',
    env: TEST_ENV,
    globalSetup: ['./tests/globalSetup.js'],
    include: ['tests/**/*.test.js'],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 120_000,
  },
});
