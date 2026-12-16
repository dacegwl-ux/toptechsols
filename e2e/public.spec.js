import { expect, test } from '@playwright/test';
import { db, expectNoHorizontalOverflow, HERO_H1, HERO_PARAGRAPH, watchErrors } from './helpers.js';

const ROUTES = [
  ['/', 'Custom Website Design & Development Worldwide | TopTechSolutions', HERO_H1],
  ['/about', 'About | TopTechSolutions', 'About TopTechSolutions'],
  ['/services', 'Services | TopTechSolutions', 'Our Services'],
  ['/services/website-development', 'Full Stack Web Development | TopTechSolutions', 'Full Stack Web Development'],
  ['/portfolio', 'Portfolio | TopTechSolutions', 'Our Recent Work'],
  ['/portfolio/bellavista-restaurant', 'Bellavista Restaurant — Restaurant Website | TopTechSolutions', 'Bellavista Restaurant'],
  ['/contact', 'Contact | TopTechSolutions', 'Get a Free Quote'],
  ['/privacy', 'Privacy Notice | TopTechSolutions', 'Privacy Notice'],
];

test.describe('server-rendered HTML (what crawlers receive, no JavaScript)', () => {
  test('homepage HTML contains the approved copy, section order, FAQ answers and metadata', async ({ request }) => {
    const res = await request.get('/');
    expect(res.status()).toBe(200);
    const html = await res.text();
    const text = html
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&#x27;/g, "'")
      .replace(/\s+/g, ' ');

    expect(text).toContain(HERO_H1);
    expect(text).toContain(HERO_PARAGRAPH);
    expect((html.match(/<h1[\s>]/g) ?? []).length).toBe(1);

    // Approved homepage order (sections 2–11), checked by the position of each section id.
    const order = ['hero', 'capabilities', 'services', 'packages', 'industries', 'portfolio', 'why', 'process', 'tools', 'about', 'team', 'quote', 'faq'].map((id) =>
      html.indexOf(`id="${id}"`),
    );
    expect(order.every((i) => i > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(html.indexOf('<header')).toBeLessThan(order[0]);
    expect(html.indexOf('<footer')).toBeGreaterThan(order[order.length - 1]);

    for (const expected of [
      'Consult Free Before Failure',
      'View Portfolio',
      'Full Stack Development',
      'Modern UI/UX',
      'E-commerce',
      'Ongoing Support',
      'Full Stack Web Development',
      'UI/UX Design',
      'E-commerce Solutions',
      'Website Maintenance',
      'Bellavista Restaurant',
      'UzEngu – English Learning',
      'IQRA Signature Salon',
      'Direct Communication',
      'Custom Solutions',
      'Quality & Support',
      '1. Discuss',
      '2. Design',
      '3. Develop',
      '4. Launch',
      'VS Code',
      'React',
      'Node.js',
      'Express',
      'MariaDB',
      'Tailwind CSS',
      'Figma',
      'GitHub',
      'More About Us',
      'Meet the Team',
      'Sikandar Iqbal',
      'Muhammad Jamshaid',
      'How much does a website cost?',
      'The cost depends on the scope of the project',
    ]) {
      expect(text, expected).toContain(expected);
    }
    // Nothing unverified or fabricated.
    for (const forbidden of ['MongoDB', '100+', '50+', '24 hours', 'years of experience', 'testimonial', 'PLACEHOLDER']) expect(text, forbidden).not.toContain(forbidden);

    expect(html).toMatch(/<title>Custom Website Design &amp; Development Worldwide \| TopTechSolutions<\/title>/);
    expect(html).toMatch(/<meta name="description" content="TopTechSolutions designs and builds custom[^"]+"/);
    expect(html).toMatch(/<link rel="canonical" href="http:\/\/127\.0\.0\.1:\d+\/"/);
    expect(html).toMatch(/<meta property="og:title"/);
    expect(html).toMatch(/<meta name="twitter:card"/);
    expect(html).toMatch(/<meta name="robots" content="index, follow/);
    const jsonLd = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    expect(jsonLd.map((j) => j['@type'])).toEqual(['WebSite', 'Organization', 'Person', 'Person', 'FAQPage']);
    expect(JSON.stringify(jsonLd)).not.toMatch(/aggregateRating|"review"|LocalBusiness|sameAs/);
    // The hero image is the LCP candidate: eager, high priority, with responsive sources and dimensions.
    expect(html).toMatch(/<source type="image\/avif" srcSet="[^"]+ 480w, [^"]+ 960w/i);
    expect(html).toMatch(/<img[^>]+width="1672"[^>]+height="941"[^>]+loading="eager"[^>]+fetchPriority="high"/i);
  });

  for (const [path, title, h1] of ROUTES) {
    test(`${path} is served as complete HTML with a unique title and one h1`, async ({ request }) => {
      const res = await request.get(path);
      expect(res.status()).toBe(200);
      expect(res.headers()['content-type']).toContain('text/html');
      expect(res.headers()['content-security-policy']).toContain("script-src 'self'");
      const html = await res.text();
      expect(html).toContain(`<title>${title.replace(/&/g, '&amp;')}</title>`);
      const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) =>
        m[1]
          .replace(/<[^>]+>/g, '')
          .replace(/&amp;/g, '&')
          .replace(/\s+/g, ' ')
          .trim(),
      );
      expect(h1s).toEqual([h1]);
      expect(html).toMatch(/<meta name="description" content="[^"]{20,}"/);
    });
  }

  test('drafts, unknown URLs and the admin shell are not indexable', async ({ request }) => {
    const terms = await request.get('/terms'); // exists only as an unpublished draft
    expect(terms.status()).toBe(404);
    expect(await terms.text()).toContain('noindex');
    expect((await request.get('/no-such-page')).status()).toBe(404);
    const privacy = await request.get('/privacy');
    expect(await privacy.text()).toContain('<meta name="robots" content="noindex, nofollow"');
    expect(privacy.headers()['x-robots-tag']).toContain('noindex');

    const admin = await request.get('/admin/quotes');
    expect(admin.status()).toBe(200);
    expect(admin.headers()['cache-control']).toBe('no-store');
    expect(admin.headers()['x-robots-tag']).toContain('noindex');
    const shell = await admin.text();
    expect(shell).toContain('<meta name="robots" content="noindex, nofollow">');
    expect(shell).not.toContain('app-data'); // no content is embedded in the admin shell
    expect((await request.get('/api/admin/quotes')).status()).toBe(401);
  });

  test('sitemap.xml and robots.txt reflect published content', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    for (const path of ['/about', '/services', '/portfolio', '/contact', '/services/ui-ux-design']) expect(sitemap).toContain(`${path}</loc>`);
    for (const path of ['/terms', '/privacy', '/admin', '/portfolio/bellavista-restaurant']) expect(sitemap).not.toContain(`${path}</loc>`);
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toMatch(/Sitemap: http:\/\/127\.0\.0\.1:\d+\/sitemap\.xml/);
  });

  test('trailing slashes redirect to the canonical URL', async ({ request }) => {
    const res = await request.get('/about/', { maxRedirects: 0 });
    expect(res.status()).toBe(301);
    expect(res.headers().location).toBe('/about');
  });
});

test.describe('public site in the browser', () => {
  test('homepage hydrates without errors, with one h1 and no horizontal overflow', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(HERO_H1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByText(HERO_PARAGRAPH)).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expectNoHorizontalOverflow(page);
    // Fonts are self-hosted: Manrope for headings, Inter for body text.
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('h1')).fontFamily)).toContain('Manrope');
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toContain('Inter');
    expect(errors).toEqual([]);
  });

  test('navigation works on this viewport and updates title, heading and focus', async ({ page, isMobile }) => {
    const errors = watchErrors(page);
    await page.goto('/');
    const open = async () => {
      if (isMobile) {
        const toggle = page.getByRole('button', { name: 'Open menu' });
        await toggle.click();
        await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
        return page.getByRole('navigation', { name: 'Mobile' });
      }
      return page.getByRole('navigation', { name: 'Main' });
    };
    await (await open()).getByRole('link', { name: 'Services', exact: true }).click();
    await expect(page).toHaveURL(/\/services$/);
    await expect(page).toHaveTitle('Services | TopTechSolutions');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Our Services');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/services$/);
    await expect(page.locator('main')).toBeFocused();

    await (await open()).getByRole('link', { name: 'FAQ', exact: true }).click();
    await expect(page).toHaveURL(/\/#faq$/);
    await expect(page.getByRole('heading', { name: 'Frequently Asked Questions' })).toBeInViewport();

    await page.getByRole('link', { name: 'Bellavista Restaurant' }).first().click();
    await expect(page).toHaveURL(/\/portfolio\/bellavista-restaurant$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bellavista Restaurant');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(HERO_H1);
    expect(errors).toEqual([]);
  });

  test('header quote button and hero CTAs lead somewhere real', async ({ page, isMobile }) => {
    await page.goto('/about');
    if (!isMobile) {
      await page
        .getByRole('banner')
        .getByRole('link', { name: /Get a Quote/ })
        .click();
      await expect(page).toHaveURL(/\/#quote$/);
      await expect(page.getByRole('form', { name: 'Quote request form' })).toBeInViewport();
    }
    await page.goto('/');
    await page.getByRole('link', { name: 'View Portfolio' }).first().click();
    await expect(page).toHaveURL(/\/portfolio$/);
    await expect(page.getByRole('link', { name: 'IQRA Signature Salon' })).toBeVisible();
  });

  test('the hero is minimal: no before/after demo by default', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#hero input[type="range"]')).toHaveCount(0);
    await expect(page.getByText('Conceptual demo')).toHaveCount(0);
    await expect(page.locator('#hero picture img')).toBeVisible();
  });

  test('FAQ accordion works with mouse and keyboard', async ({ page }) => {
    await page.goto('/#faq');
    const cost = page.getByRole('button', { name: 'How much does a website cost?' });
    const answer = page.getByText('The cost depends on the scope of the project');
    await expect(cost).toHaveAttribute('aria-expanded', 'false');
    await expect(answer).toBeHidden();
    await cost.click();
    await expect(cost).toHaveAttribute('aria-expanded', 'true');
    await expect(answer).toBeVisible();
    await cost.focus();
    await page.keyboard.press('ArrowDown');
    const next = page.getByRole('button', { name: 'How long does it take to build a website?' });
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(next).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Space');
    await expect(next).toHaveAttribute('aria-expanded', 'false');
  });

  test('quote form: validation, then a real submission persisted to MariaDB', async ({ page }, testInfo) => {
    const errors = watchErrors(page);
    const email = `visitor-${testInfo.project.name}-${Date.now()}@example.test`;
    await page.goto('/contact');
    const form = page.getByRole('form', { name: 'Quote request form' });
    await form.getByRole('button', { name: /Get My Free Quote/ }).click();
    const summary = form.getByRole('alert').first();
    await expect(summary).toContainText('Please fix these 4 fields');
    await expect(summary).toBeFocused();
    await expect(form.getByLabel(/Your Name/)).toHaveAttribute('aria-invalid', 'true');

    await form.getByLabel(/Your Name/).fill('Playwright Visitor');
    await form.getByLabel(/Email Address/).fill(email);
    await form.getByLabel(/Phone Number/).fill('+92 300 1234567');
    await form.getByLabel(/Project Type/).selectOption('E-commerce Solutions');
    await form.getByLabel(/Budget Range/).selectOption('$1,000–$3,000');
    await form.getByLabel(/Expected Launch/).selectOption('1–3 months');
    await form.getByLabel(/Project Details/).fill('I would like an online store for my shop with around forty products.');
    await page.waitForTimeout(2100); // a person takes longer than the anti-bot minimum fill time
    await form.getByRole('button', { name: /Get My Free Quote/ }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Request received' })).toBeVisible();

    const rows = await db('SELECT full_name, phone, project_type, budget_range, expected_launch, status, source_path FROM quote_requests WHERE email = ?', [email]);
    expect(rows).toEqual([
      {
        full_name: 'Playwright Visitor',
        phone: '+92 300 1234567',
        project_type: 'E-commerce Solutions',
        budget_range: '$1,000–$3,000',
        expected_launch: '1–3 months',
        status: 'new',
        source_path: '/contact',
      },
    ]);
    expect(errors).toEqual([]);
  });

  test('keyboard: skip link is the first stop and focus is visible', async ({ page, isMobile }) => {
    test.skip(isMobile, 'hardware-keyboard flow');
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
    await page.goto('/');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const s = getComputedStyle(document.activeElement);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style).toBe('solid');
    expect(outline.width).toBeGreaterThanOrEqual(2);
  });

  test('images are responsive and lazy below the fold', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('#hero picture img');
    await expect(hero).toHaveAttribute('loading', 'eager');
    await expect(hero).toHaveAttribute('alt', /Illustration/);
    expect(await hero.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    // The browser picked a modern format from the <picture> sources.
    expect(await hero.evaluate((img) => img.currentSrc)).toMatch(/\.(avif|webp)$/);
  });
});

test.describe('responsive layout', () => {
  test.skip(({ isMobile }) => isMobile, 'viewport sweep runs once, in the desktop project');
  for (const width of [320, 375, 768, 1024, 1440]) {
    test(`no horizontal overflow and a usable layout at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const path of ['/', '/services', '/portfolio', '/contact', '/portfolio/bellavista-restaurant']) {
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        await expectNoHorizontalOverflow(page);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      }
      await page.goto('/');
      // Navigation is reachable at every width: inline on desktop, behind the menu button otherwise.
      if (width >= 1280) await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
      else await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible();
      // The quote form is a single column on phones.
      await page.goto('/contact');
      const name = await page.getByLabel(/Your Name/).boundingBox();
      const emailBox = await page.getByLabel(/Email Address/).boundingBox();
      if (width < 640) expect(emailBox.y).toBeGreaterThan(name.y + 20);
      else expect(Math.abs(emailBox.y - name.y)).toBeLessThan(5);
      // Primary touch targets are at least ~44px tall.
      const submit = await page.getByRole('button', { name: /Get My Free Quote/ }).boundingBox();
      expect(submit.height).toBeGreaterThanOrEqual(43);
    });
  }
});
