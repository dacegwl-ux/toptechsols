import { expect } from '@playwright/test';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { ACCOUNTS, PASSWORD } from './accounts.mjs';
import { E2E_ENV } from '../playwright.config.js';

dotenv.config();

// Direct database access, used only to assert that the UI really persisted something.
export async function db(sql, params = []) {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: E2E_ENV.DB_NAME,
  });
  try {
    const [rows] = await conn.execute(sql, params);
    return rows;
  } finally {
    await conn.end();
  }
}

export async function signIn(page, role = 'super_admin') {
  await page.goto('/admin');
  await page.getByLabel('Email address').fill(ACCOUNTS[role]);
  await page.getByLabel('Password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();
}

// Collects console errors and failed requests; tests assert the list is empty.
export function watchErrors(page) {
  const errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

export async function expectNoHorizontalOverflow(page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
  expect(scrollWidth, `page is ${scrollWidth}px wide in a ${clientWidth}px viewport`).toBeLessThanOrEqual(clientWidth);
}

export const HERO_H1 = 'Your Business. Your Vision. Our Expertise.';
export const HERO_PARAGRAPH = 'We build websites that turn your ideas into a powerful online presence, helping your business connect with customers and grow.';
