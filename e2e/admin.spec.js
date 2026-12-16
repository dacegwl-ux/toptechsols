import { expect, test } from '@playwright/test';
import sharp from 'sharp';
import { ACCOUNTS, PASSWORD } from './accounts.mjs';
import { db, signIn, watchErrors } from './helpers.js';

const pagePath = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '');

test.describe('admin authentication', () => {
  test('rejects wrong credentials, signs in by keyboard only, signs out', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await page.getByLabel('Email address').fill(ACCOUNTS.super_admin);
    await page.getByLabel('Password').fill('definitely-wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).toHaveText(/The email or password is incorrect/);

    // Keyboard only.
    await page.getByLabel('Email address').focus();
    await page.keyboard.press('Tab');
    await page.keyboard.type(PASSWORD);
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible();

    const cookies = await page.context().cookies(`${new URL(page.url()).origin}/api/admin/auth/me`);
    const sid = cookies.find((c) => c.name === 'sid');
    expect(sid).toMatchObject({ httpOnly: true, sameSite: 'Strict', path: '/api/admin' });
    expect(await page.evaluate(() => document.cookie)).not.toContain('sid'); // not readable by scripts

    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await page.goto('/admin/quotes');
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  });

  test('an expired session returns the user to sign-in with an explanation', async ({ page }) => {
    await signIn(page, 'editor');
    await db('DELETE s FROM admin_sessions s JOIN admin_users u ON u.id = s.user_id WHERE u.email = ?', [ACCOUNTS.editor]);
    await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Pages & sections' }).click();
    await expect(page.getByText('Your session has ended. Please sign in again.')).toBeVisible();
  });
});

test.describe('role-based access in the UI', () => {
  test('editor: content only — no quotes, users, audit or sensitive settings', async ({ page }) => {
    await signIn(page, 'editor');
    const nav = page.getByRole('navigation', { name: 'Admin' });
    await expect(nav.getByRole('link', { name: 'Pages & sections' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Media library' })).toBeVisible();
    for (const hidden of ['Quote requests', 'Users', 'Audit log']) await expect(nav.getByRole('link', { name: hidden })).toHaveCount(0);
    await expect(page.getByText('Published pages')).toBeVisible();
    await expect(page.getByText('Quote requests per day')).toHaveCount(0);
    await page.goto('/admin/quotes');
    await expect(page.getByText('You do not have access to this area.')).toBeVisible();
    await page.goto('/admin/settings');
    await expect(page.getByRole('button', { name: 'Quote form' })).toBeVisible();
    for (const hidden of ['Brand', 'Theme', 'Maintenance', 'Notifications']) await expect(page.getByRole('button', { name: hidden, exact: true })).toHaveCount(0);
    // The API refuses too, whatever the UI shows.
    const status = await page.evaluate(async () => (await fetch('/api/admin/quotes')).status);
    expect(status).toBe(403);
  });

  test('leads manager: quotes only', async ({ page }) => {
    await signIn(page, 'leads_manager');
    const nav = page.getByRole('navigation', { name: 'Admin' });
    await expect(nav.getByRole('link')).toHaveText(['Dashboard', 'Quote requests']);
    await expect(page.getByText('Quote requests per day')).toBeVisible();
    await page.goto('/admin/pages');
    await expect(page.getByText('You do not have access to this area.')).toBeVisible();
    expect(await page.evaluate(async () => (await fetch('/api/admin/pages')).status)).toBe(403);
  });
});

test.describe('content publishing', () => {
  test('edit → save draft → preview → publish → live HTML updates → roll back', async ({ page, request, context }) => {
    const ORIGINAL = 'Full Stack Developer & Designer';
    const CHANGED = `Web Developer & Designer — edited ${Date.now()}`;
    const liveIntro = async () => pagePath(await (await request.get('/about')).text());

    await signIn(page, 'editor');
    const errors = watchErrors(page); // after sign-in: the pre-login session probe is an expected 401
    await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Pages & sections' }).click();
    await page.getByRole('link', { name: 'About', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Edit: About' })).toBeVisible();
    await page.getByRole('button', { name: /Page header/ }).click();
    await page.getByLabel('Intro text').fill(CHANGED);
    await expect(page.getByText('Unsaved changes')).toBeVisible();

    await page.getByRole('button', { name: 'Save draft' }).click();
    await expect(page.getByText('Draft saved. It is not public until you publish.')).toBeVisible();
    await expect(page.getByText('Draft changes')).toBeVisible();
    expect(await liveIntro()).not.toContain('edited'); // the public page is untouched

    // Preview shows the draft with the real public components, clearly marked, and is not public.
    const [preview] = await Promise.all([context.waitForEvent('page'), page.getByRole('button', { name: 'Preview draft' }).click()]);
    await expect(preview.getByText('Draft preview — not public.')).toBeVisible();
    await expect(preview.getByText(CHANGED)).toBeVisible();
    await expect(preview.getByRole('heading', { level: 1 })).toHaveText('About TopTechSolutions');
    const previewId = preview.url().split('/').pop();
    expect((await request.post(`/api/admin/content/${previewId}/preview`, { data: {} })).status()).toBe(401);
    await preview.close();

    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByText('Published. The live page has been updated.')).toBeVisible();
    expect(await liveIntro()).toContain(CHANGED.replace('&', '&amp;')); // server-rendered HTML refreshed immediately

    // History: roll back to the original seeded version.
    await page.getByRole('tab', { name: 'History' }).click();
    await expect(page.getByText('Live', { exact: true })).toBeVisible();
    await page.getByRole('listitem').filter({ hasText: 'seed' }).getByRole('button', { name: 'Roll back to this' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Roll back and publish' }).click();
    await expect(page.getByText('Rolled back. The live page now shows that version.')).toBeVisible();
    const html = await liveIntro();
    expect(html).not.toContain('edited');
    expect(html).toContain(ORIGINAL.replace('&', '&amp;'));

    const audit = await db("SELECT action FROM audit_events WHERE resource_type = 'page' AND actor_email = ? ORDER BY id", [ACCOUNTS.editor]);
    expect(audit.map((a) => a.action)).toEqual(['page.draft_save', 'page.publish', 'page.rollback']);
    expect(errors, JSON.stringify(errors)).toEqual([]);
  });

  test('hiding a homepage section removes it from the live page; unsaved changes are guarded', async ({ page, request }) => {
    await signIn(page, 'editor');
    await page.goto('/admin/pages');
    await page.getByRole('link', { name: 'Home', exact: true }).click();
    await page.getByRole('button', { name: 'Hide tools' }).click();
    // Leaving with unsaved changes asks first.
    page.once('dialog', (d) => d.dismiss());
    await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'FAQs' }).click();
    await expect(page.getByRole('heading', { name: 'Edit: Home' })).toBeVisible();

    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByText('Published. The live page has been updated.')).toBeVisible();
    expect(await (await request.get('/')).text()).not.toContain('id="tools"');

    await page.getByRole('button', { name: 'Show tools' }).click();
    await page.getByRole('button', { name: 'Publish', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByText('Published. The live page has been updated.')).toBeVisible();
    expect(await (await request.get('/')).text()).toContain('id="tools"');
  });

  test('FAQ manager: a new published FAQ appears on the homepage and in JSON-LD', async ({ page, request }) => {
    await signIn(page, 'editor');
    await page.goto('/admin/faqs');
    await page.getByRole('button', { name: 'Add faq' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Question').fill('Can you redesign an existing website?');
    await dialog.getByRole('textbox', { name: 'Answer' }).click();
    await page.keyboard.type('Yes. Send the details through the quote form.');
    await dialog.getByLabel('Status').selectOption('published');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('FAQ saved. The website has been updated.')).toBeVisible();
    const html = await (await request.get('/')).text();
    expect(html).toContain('Can you redesign an existing website?');
    expect(html).toMatch(/"name":"Can you redesign an existing website\?","acceptedAnswer"/);

    await page.getByRole('listitem').filter({ hasText: 'Can you redesign an existing website?' }).getByRole('button', { name: 'Delete faq' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByText('FAQ deleted.')).toBeVisible();
    expect(await (await request.get('/')).text()).not.toContain('Can you redesign an existing website?');
  });
});

test.describe('media library', () => {
  test('uploads an image, rejects an SVG, and uses the image as a project cover on the live site', async ({ page, request }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const png = await sharp({ create: { width: 1280, height: 800, channels: 3, background: { r: 11, g: 98, b: 206 } } })
      .png()
      .toBuffer();
    await signIn(page, 'editor');
    await page.goto('/admin/media');
    await expect(page.getByLabel('Upload images')).toBeAttached();

    await page.getByLabel('Upload images').setInputFiles({ name: 'e2e-cover-shot.png', mimeType: 'image/png', buffer: png });
    await expect(page.getByText('1 image uploaded and optimised.')).toBeVisible();
    await expect(page.getByRole('button', { name: /e2e-cover-shot/ })).toBeVisible();
    const [asset] = await db("SELECT id, storage_key, mime_type, width_px FROM media_assets WHERE title = 'e2e-cover-shot'");
    expect(asset).toMatchObject({ mime_type: 'image/webp', width_px: 1280 });
    expect((await request.get(`/media/${asset.storage_key}`)).status()).toBe(200);

    await page
      .getByLabel('Upload images')
      .setInputFiles({ name: 'logo.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>') });
    await expect(page.getByText(/logo\.svg: Only JPEG, PNG, WebP and AVIF images can be uploaded/)).toBeVisible();

    // Alt text.
    await page.getByRole('button', { name: /e2e-cover-shot/ }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Default alt text').fill('Screenshot placeholder used by the automated test');
    await dialog.getByRole('button', { name: 'Save details' }).click();
    await expect(page.getByText('Image details saved.')).toBeVisible();
    await dialog.getByRole('button', { name: 'Close' }).click();

    // Use it as the cover of a project and check the live page.
    await page.goto('/admin/projects');
    await page.getByRole('link', { name: 'UzEngu – English Learning' }).click();
    await page.getByRole('group', { name: 'Cover image (screenshot)' }).getByRole('button', { name: 'Choose image' }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /e2e-cover-shot/ })
      .click();
    await page.getByLabel('Cover alt text').fill('UzEngu website preview (test image)');
    await page.getByRole('button', { name: 'Save project' }).click();
    await expect(page.getByText('Project saved. The website has been updated.')).toBeVisible();

    const live = await (await request.get('/portfolio/uzengu-english-learning')).text();
    expect(live).toContain('alt="UzEngu website preview (test image)"');
    expect(live).toMatch(/<source type="image\/avif" srcSet="[^"]*e2e-cover-shot-480\.avif 480w/i);
    expect(live).not.toContain('Preview image coming soon');

    // A referenced image cannot be destroyed: it is only hidden from the library.
    await page.goto('/admin/media');
    await page.getByRole('button', { name: /e2e-cover-shot/ }).click();
    await expect(page.getByRole('dialog').getByText('Project “UzEngu – English Learning”')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('dialog').filter({ hasText: 'This image is in use' }).getByRole('button', { name: 'Hide from library' }).click();
    await expect(page.getByText('Image hidden from the library (still used by content).')).toBeVisible();
    expect((await request.get(`/media/${asset.storage_key}`)).status()).toBe(200);
    expect(errors).toEqual([]);
  });
});

test.describe('quote lifecycle', () => {
  test('public submission → CRM list → status, assignment, note → CSV export → delete', async ({ page, request }) => {
    const email = `lifecycle-${Date.now()}@example.test`;
    const created = await request.post('/api/quotes', {
      data: {
        fullName: '=HYPERLINK("http://evil.example","Click")',
        email,
        phone: '',
        projectType: 'Website Development',
        budgetRange: 'Not sure yet',
        expectedLaunch: '',
        projectDetails: 'Lifecycle test: please build a five page website for my company.',
        website: '',
        elapsedMs: 8000,
      },
    });
    expect(created.status()).toBe(201);
    // The public API offers no way to read it back.
    expect((await request.get('/api/quotes')).status()).toBe(404);

    await signIn(page, 'leads_manager');
    await expect(page.getByRole('link', { name: /HYPERLINK/ })).toBeVisible(); // recent requests on the dashboard
    await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Quote requests' }).click();
    await page.getByLabel('Search').fill(email);
    const row = page.getByRole('row').filter({ hasText: email });
    await expect(row).toContainText('New');
    await row.getByRole('link').click();

    await expect(page.getByText('Lifecycle test: please build a five page website for my company.')).toBeVisible();
    await page.getByLabel('Status').selectOption('contacted');
    await expect(page.getByText('Status updated.')).toBeVisible();
    await page.getByLabel('Assigned to').selectOption({ label: 'E2E leads_manager' });
    await expect(page.getByText('Assignment updated.')).toBeVisible();
    await page.getByLabel('Add a note').fill('Replied by email. Waiting for content.');
    await page.getByRole('button', { name: 'Add note' }).click();
    await expect(page.getByText('Replied by email. Waiting for content.')).toBeVisible();
    expect(await db('SELECT q.status, n.body FROM quote_requests q JOIN quote_notes n ON n.quote_id = q.id WHERE q.email = ?', [email])).toEqual([
      { status: 'contacted', body: 'Replied by email. Waiting for content.' },
    ]);

    // CSV export neutralises spreadsheet formulas.
    await page.getByRole('link', { name: 'All quote requests' }).click();
    await page.getByLabel('Search').fill(email);
    await expect(page.getByRole('row').filter({ hasText: email })).toContainText('Contacted');
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Export CSV' }).click()]);
    expect(download.suggestedFilename()).toMatch(/^quote-requests-\d{4}-\d{2}-\d{2}\.csv$/);
    const stream = await download.createReadStream();
    let csv = '';
    for await (const chunk of stream) csv += chunk.toString('utf8');
    expect(csv).toContain(email);
    expect(csv).toContain(`"'=HYPERLINK(""http://evil.example"",""Click"")"`);

    // Delete (soft) — gone from the list, restorable from "Deleted".
    await page.getByRole('row').filter({ hasText: email }).getByRole('link').click();
    await page.getByRole('button', { name: 'Delete request' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(page.getByText('Request deleted.')).toBeVisible();
    await page.getByLabel('Search').fill(email);
    await expect(page.getByText('No quote requests match these filters.')).toBeVisible();
    await page.getByLabel('Show').selectOption('only');
    await expect(page.getByRole('row').filter({ hasText: email })).toBeVisible();
  });
});

test.describe('settings, SEO and users', () => {
  test('theme guard blocks an unreadable colour; maintenance mode takes the public site down and back', async ({ page, request }) => {
    await signIn(page, 'super_admin');
    await page.goto('/admin/settings');
    await page.getByRole('button', { name: 'Theme', exact: true }).click();
    await page.getByLabel('Navy (text, footer)', { exact: true }).fill('#A9C7E8');
    await expect(page.getByRole('alert').filter({ hasText: 'contrast ratio' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: 'Reset to the approved theme' }).click();
    await expect(page.getByLabel('Navy (text, footer)', { exact: true })).toHaveValue('#0F4C5C');

    page.once('dialog', (d) => d.accept()); // discard the unsaved theme edit
    await page.getByRole('button', { name: 'Maintenance', exact: true }).click();
    await page.getByLabel('Maintenance mode is on').check();
    await page.getByLabel('Message for visitors').fill('Back shortly.');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Maintenance mode saved.')).toBeVisible();
    const down = await request.get('/');
    expect(down.status()).toBe(503);
    expect(await down.text()).toContain('Back shortly.');
    expect((await request.get('/admin')).status()).toBe(200);
    await page.getByLabel('Maintenance mode is on').uncheck();
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Maintenance mode saved.').last()).toBeVisible();
    expect((await request.get('/')).status()).toBe(200);
  });

  test('SEO: page metadata edits reach the live HTML; a redirect works', async ({ page, request }) => {
    await signIn(page, 'editor');
    await page.goto('/admin/seo');
    await expect(page.getByText(/URLs? in the sitemap/)).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: 'Services', exact: true }).click();
    await page.getByRole('tab', { name: 'SEO' }).click();
    await page.getByLabel('SEO title').fill('Web Design & Development Services');
    await page.getByRole('button', { name: 'Save SEO settings' }).click();
    await expect(page.getByText('SEO settings saved.')).toBeVisible();
    expect(await (await request.get('/services')).text()).toContain('<title>Web Design &amp; Development Services</title>');
    await page.getByLabel('SEO title').fill('');
    await page.getByRole('button', { name: 'Save SEO settings' }).click();
    await expect(page.getByText('SEO settings saved.').last()).toBeVisible();

    await page.goto('/admin/seo');
    await page.getByRole('button', { name: 'Add redirect' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel(/^From path/).fill('/work');
    await dialog.getByLabel(/^To/).fill('/portfolio');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Redirect saved.')).toBeVisible();
    const res = await request.get('/work', { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers().location).toBe('/portfolio');
  });

  test('super admin invites a user who sets a password and signs in with the right role', async ({ page, browser }) => {
    const email = `invited-${Date.now()}@example.test`;
    await signIn(page, 'super_admin');
    await page.goto('/admin/users');
    await page.getByRole('button', { name: 'Invite user' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Email address').fill(email);
    await dialog.getByLabel('Name').fill('Invited Leads');
    await dialog.getByLabel('Role').selectOption('leads_manager');
    await dialog.getByRole('button', { name: 'Create invitation' }).click();
    const link = await page.getByLabel('Password setup link').inputValue();
    expect(link).toMatch(/\/admin\/set-password\?token=[a-f0-9]{64}$/);
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByRole('listitem').filter({ hasText: email })).toContainText('Invite pending');

    const other = await browser.newContext();
    const guest = await other.newPage();
    await guest.goto(link);
    await expect(guest.getByRole('heading', { name: 'Welcome — set your password' })).toBeVisible();
    expect(guest.url()).not.toContain('token='); // token removed from the address bar
    await guest.getByLabel(/^New password/).fill('Invited-User-Passphrase-1');
    await guest.getByLabel('Repeat new password').fill('Invited-User-Passphrase-1');
    await guest.getByRole('button', { name: 'Save password' }).click();
    await guest.getByRole('link', { name: 'Go to sign in' }).click();
    await guest.getByLabel('Email address').fill(email);
    await guest.getByLabel('Password').fill('Invited-User-Passphrase-1');
    await guest.getByRole('button', { name: 'Sign in' }).click();
    await expect(guest.getByRole('navigation', { name: 'Admin' }).getByRole('link')).toHaveText(['Dashboard', 'Quote requests']);
    await guest.goto(link); // the link is single-use
    await expect(guest.getByRole('heading', { name: 'Link not valid' })).toBeVisible();
    await other.close();

    await page.goto('/admin/audit');
    await expect(page.getByText('user.invite').first()).toBeVisible();
  });

  test('admin screens have no horizontal overflow on a phone-sized viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await signIn(page, 'super_admin');
    for (const path of ['', '/quotes', '/pages', '/projects', '/media', '/seo', '/settings', '/users', '/audit']) {
      await page.goto(`/admin${path}`);
      await page.waitForLoadState('networkidle');
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
      expect(scrollWidth, path).toBeLessThanOrEqual(clientWidth);
    }
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.locator('#admin-drawer').getByRole('link', { name: 'Quote requests' })).toBeVisible();
  });
});
