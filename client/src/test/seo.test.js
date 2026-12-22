import { describe, expect, it } from 'vitest';
import { buildHead, headTags, renderHeadToString } from '../../../shared/seo.js';
import { makeQuoteSchema } from '../../../shared/quote.js';
import { can } from '../../../shared/permissions.js';
import { sanitizeContent } from '../../../shared/sections.js';
import { site } from './fixtures.jsx';

const home = {
  kind: 'page',
  page: {
    slug: 'home',
    title: 'Home',
    metaTitle: '',
    metaDescription: 'Home description.',
    canonicalUrl: '',
    noindex: false,
    ogImage: '',
    publishedAt: '2026-01-01T00:00:00.000Z',
    sections: [{ id: 'faq', type: 'faq' }],
  },
};

describe('SEO head builder', () => {
  it('homepage: title, description, canonical, robots, OG and grounded JSON-LD', () => {
    const head = buildHead({ site, route: home, path: '/' });
    expect(head.title).toBe('TopTechSolutions — Web Development & Design');
    expect(head.description).toBe('Home description.');
    expect(head.canonical).toBe('https://example.test/');
    expect(head.robots).toContain('index, follow');
    const types = head.jsonLd.map((j) => j['@type']);
    expect(types).toEqual(['Organization','WebSite']);
    // No sameAs without verified social links; never any ratings, reviews or business address.
    expect(head.jsonLd[0].sameAs).toBeUndefined();
    expect(head.jsonLd[0].name).toBe('TopTechSolutions');
    expect(JSON.stringify(head.jsonLd)).not.toMatch(/aggregateRating|review|LocalBusiness|address|award/i);
  });

  it('FAQPage is emitted only where the FAQ is visible', () => {
    const about = { kind: 'page', page: { ...home.page, slug: 'about', title: 'About', sections: [] } };
    const head = buildHead({ site, route: about, path: '/about' });
    expect(head.title).toBe('About | TopTechSolutions');
    expect(head.jsonLd.map((j) => j['@type'])).toEqual(['Organization', 'BreadcrumbList']);
  });

  it('team members become Person entries only where the team section is visible', () => {
    const withTeam = { kind: 'page', page: { ...home.page, slug:'about', sections: [{ id: 'team', type: 'team' }] } };
    const people = buildHead({ site, route: withTeam, path: '/' }).jsonLd.filter((j) => j['@type'] === 'Person');
    expect(people.map((p) => p.name)).toEqual(['Sikandar Iqbal', 'Muhammad Jamshaid']);
    expect(people[0]).toMatchObject({ jobTitle: 'Web Developer & Designer', worksFor: { '@id': 'https://example.test/#organization' } });
    expect(people[1].jobTitle).toBeUndefined();
    expect(buildHead({ site, route: home, path: '/' }).jsonLd.some((j) => j['@type'] === 'Person')).toBe(false);
  });

  it('noindex pages get no canonical and a noindex robots tag', () => {
    const head = buildHead({ site, route: { kind: 'page', page: { ...home.page, slug: 'privacy', title: 'Privacy', noindex: true, sections: [] } }, path: '/privacy' });
    expect(head.robots).toBe('noindex, nofollow');
    expect(head.canonical).toBe('');
    expect(headTags(head).some((t) => t.attrs.rel === 'canonical')).toBe(false);
    const whole = buildHead({ site: { ...site, seo: { ...site.seo, robotsPolicy: 'noindex' } }, route: home, path: '/' });
    expect(whole.robots).toBe('noindex, nofollow');
  });

  it('project and 404 routes', () => {
    const project = {
      kind: 'project',
      project: {
        name: 'Bellavista Restaurant',
        slug: 'bellavista-restaurant',
        category: 'Restaurant Website',
        summary: '',
        tags: [],
        cover: null,
        noindex: false,
        metaTitle: '',
        metaDescription: '',
        updatedAt: null,
      },
    };
    const head = buildHead({ site, route: project, path: '/portfolio/bellavista-restaurant' });
    expect(head.title).toBe('Bellavista Restaurant — Restaurant Website | TopTechSolutions');
    expect(head.jsonLd.map((j) => j['@type'])).toEqual(['Organization','CreativeWork', 'BreadcrumbList']);
    expect(head.jsonLd[2].itemListElement.map((i) => i.name)).toEqual(['Home', 'Portfolio', 'Bellavista Restaurant']);
    const missing = buildHead({ site, route: { kind: 'notfound' }, path: '/nope' });
    expect(missing.robots).toBe('noindex, nofollow');
    expect(missing.jsonLd).toEqual([]);
  });

  it('escapes values when rendered to HTML', () => {
    const evil = { ...home, page: { ...home.page, slug:'about', metaTitle: '"><script>alert(1)</script>', metaDescription: '</title><script>x</script>' } };
    const html = renderHeadToString(
      buildHead({ site: { ...site, faqs: [{ id: 1, question: '</script><script>alert(2)</script>', answerHtml: '<p>a</p>', icon: 'clock' }] }, route: evil, path: '/' }),
    );
    expect(html).not.toMatch(/<script>alert/);
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('\\u003c/script>');
  });
});

describe('shared rules', () => {
  it('quote schema validates and normalises', () => {
    const schema = makeQuoteSchema(site.quoteForm);
    const good = schema.safeParse({
      fullName: '  Ali  ',
      email: 'ali@email.com',
      phone: '',
      projectType: 'UI/UX Design',
      budgetRange: '',
      expectedLaunch: 'Flexible',
      projectDetails: 'A long enough description of the project.',
    });
    expect(good.success).toBe(true);
    expect(good.data).toMatchObject({ fullName: 'Ali', phone: null, budgetRange: null, expectedLaunch: 'Flexible' });
    const bad = schema.safeParse({ fullName: 'A', email: 'x', phone: 'abc', projectType: 'Other thing', projectDetails: 'short' });
    expect(bad.success).toBe(false);
    expect(new Set(bad.error.issues.map((i) => i.path[0]))).toEqual(new Set(['fullName', 'email', 'phone', 'projectType']));
    // Short form: a name plus a phone number (no email, no message, no service) is enough.
    const short = schema.safeParse({ fullName: 'Ali', phone: '+92 300 1234567' });
    expect(short.success).toBe(true);
    expect(short.data).toMatchObject({ email: '', projectDetails: '', projectType: 'General enquiry' });
    const noContact = schema.safeParse({ fullName: 'Ali' });
    expect(noContact.error.issues.map((i) => i.path[0])).toEqual(['email']);
    expect(schema.safeParse({}).error.issues.every((i) => i.message !== 'Required')).toBe(true);
  });

  it('permission matrix', () => {
    expect(can('editor', 'content:write')).toBe(true);
    expect(can('editor', 'quotes:read')).toBe(false);
    expect(can('leads_manager', 'quotes:export')).toBe(true);
    expect(can('leads_manager', 'content:read')).toBe(false);
    expect(can('editor', 'users:manage')).toBe(false);
    expect(can('super_admin', 'audit:read')).toBe(true);
    expect(can('nobody', 'dashboard:read')).toBe(false);
  });

  it('content sanitiser enforces types, ids and limits', () => {
    const ctx = { sanitizeHtml: (v) => v.replace(/<script.*?<\/script>/g, '') };
    const { content, errors } = sanitizeContent(
      {
        sections: [
          { id: 'Hero', type: 'hero', data: { titleLine: 'x'.repeat(500), imageMode: 'weird', primaryCta: { label: 'Go', url: 'javascript:1' }, image: { mediaId: '7', alt: 5 } } },
        ],
      },
      ctx,
    );
    expect(errors).toEqual([]);
    const data = content.sections[0].data;
    expect(content.sections[0].id).toBe('hero');
    expect(data.titleLine).toHaveLength(120);
    expect(data.imageMode).toBe('illustration');
    expect(data.primaryCta).toEqual({ label: 'Go', url: '' });
    expect(data.image).toEqual({ mediaId: 7, alt: '5' });
    expect(sanitizeContent({ sections: 'nope' }, ctx).errors).toHaveLength(1);
  });
});
