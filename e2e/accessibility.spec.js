import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { signIn } from './helpers.js';

// Automated WCAG 2.1 A/AA checks with axe-core. Automated tools catch only part of all accessibility
// problems; see docs/ACCESSIBILITY.md for what still needs manual testing.
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const summarize = (violations) => violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s) — ${v.nodes[0].target.join(' ')}`);

test.describe('accessibility (axe-core, WCAG 2.1 A/AA)', () => {
  test.skip(({ isMobile }) => isMobile, 'run once per viewport size below');

  for (const path of ['/', '/about', '/services', '/services/ui-ux-design', '/portfolio', '/portfolio/iqra-signature-salon', '/contact', '/privacy', '/no-such-page']) {
    for (const [label, viewport] of [
      ['desktop', { width: 1440, height: 900 }],
      ['phone', { width: 375, height: 800 }],
    ]) {
      test(`${path} has no detectable violations (${label})`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(summarize(results.violations)).toEqual([]);
      });
    }
  }

  test('homepage with the FAQ open, the mobile menu open and form errors showing', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: 'How much does a website cost?' }).click();
    await page.getByRole('button', { name: /Get My Free Quote/ }).click();
    await expect(page.getByRole('alert').first()).toBeVisible();
    await page.getByRole('button', { name: 'Open menu' }).click();
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(summarize(results.violations)).toEqual([]);
  });

  test('admin: sign-in, dashboard, page editor, quotes, media and settings', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    expect(summarize((await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations)).toEqual([]);
    await signIn(page, 'super_admin');
    for (const path of ['', '/quotes', '/pages', '/pages/1', '/projects', '/faqs', '/navigation', '/media', '/seo', '/settings', '/users', '/audit']) {
      await page.goto(`/admin${path}`);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(summarize(results.violations), `/admin${path}`).toEqual([]);
    }
  });
});
