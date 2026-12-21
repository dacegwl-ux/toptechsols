// Builds the <head> description for a public route from data that is visible
// on the page. The same function runs during server rendering (HTML string)
// and in the browser after client-side navigation.

import { serviceBreadcrumbs } from './serviceArchitecture.js';
import { pagePath } from './routes.js';
import { priceLabel, visibleServiceFaqs } from './serviceCards.js';
import { serviceAreas, pageBreadcrumbs } from './technicalSeo.js';

function stripHtml(html) {
  return String(html || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(s, max) {
  const t = String(s || '').trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

function absolute(baseUrl, path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${baseUrl}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function buildHead({ site, route, path }) {
  const seo = site?.seo ?? {};
  const brand = site?.brand ?? {};
  const baseUrl = String(seo.baseUrl || '').replace(/\/+$/, '');
  const siteName = brand.name || 'Website';
  // The brand is an organisation; team members (when shown on a page) are people who work for it.
  const orgId = `${baseUrl}/#organization`;
  const organization = { '@type': 'Organization', '@id': orgId, name: brand.name, url: `${baseUrl}/` };
  if (seo.internationalCoverage === true) organization.areaServed = serviceAreas.map(name=>({'@type':'Place',name}));
  // Description is not always displayed in the shared footer; omit unverified claims.
  if (brand.logo?.url) organization.logo = absolute(baseUrl, brand.logo.url);
  const sameAs = (site?.social ?? []).map((s) => s.url).filter(Boolean);
  if (sameAs.length) organization.sameAs = sameAs;
  const people = (site?.team ?? []).map((m) => {
    const person = { '@context': 'https://schema.org', '@type': 'Person', name: m.name, worksFor: { '@id': orgId } };
    if (m.role) person.jobTitle = m.role;
    if (m.photo?.url) person.image = absolute(baseUrl, m.photo.url);
    return person;
  });

  let title = seo.defaultTitle || siteName;
  let description = seo.defaultDescription || brand.description || '';
  let canonical = absolute(baseUrl, path === '/' ? '/' : path);
  let noindex = seo.robotsPolicy === 'noindex';
  // A bundled share image (client/public/og-default.jpg) is used until one is set in Admin → SEO.
  let ogImage = seo.defaultOgImage || '/og-default.jpg';
  let ogType = 'website';
  let modified = null;
  const jsonLd = [];
  const crumbs = [];
  const withTemplate = (t) => (seo.titleTemplate && seo.titleTemplate.includes('%s') ? seo.titleTemplate.replace('%s', t) : `${t} | ${siteName}`);

  if (route?.kind === 'page' && route.page) {
    const page = route.page;
    const isHome = page.slug === 'home';
    title = page.metaTitle || (isHome ? seo.defaultTitle || siteName : withTemplate(page.title));
    description = page.metaDescription || description;
    canonical = page.canonicalUrl ? absolute(baseUrl,page.canonicalUrl) : absolute(baseUrl, pagePath(page.slug));
    noindex = noindex || Boolean(page.noindex);
    ogImage = page.ogImage || ogImage;
    modified = page.updatedAt || page.publishedAt || null;
    // Blog posts and guides (pages with a category) are articles.
    if (!isHome && page.category) {
      ogType = 'article';
      const article = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: truncate(page.title, 110),
        description: truncate(description, 300) || undefined,
        articleSection: page.category,
        mainEntityOfPage: canonical,
        url: canonical,
        author: { '@id': orgId, '@type': 'Organization', name: brand.name },
        publisher: { '@id': orgId },
        image: absolute(baseUrl, ogImage),
      };
      if (page.publishedAt) article.datePublished = page.publishedAt;
      if (page.updatedAt || page.publishedAt) article.dateModified = page.updatedAt || page.publishedAt;
      jsonLd.push(article);
    }
    if (isHome) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: `${baseUrl}/`,
        name: siteName,
        description: description || undefined,
        publisher: { '@id': orgId },
      });
    } else {
      crumbs.push(...pageBreadcrumbs(page,site));
    }

    // Person entries only where the team is actually visible on the page.
    if (!isHome && (page.sections ?? []).some((s) => s.visible !== false && s.type === 'team')) jsonLd.push(...people);
    // FAQPage only when the FAQ is actually visible on this page.
    const hasFaq = !isHome && (page.sections ?? []).some((s) => s.visible !== false && s.type === 'faq');
    const faqs = site?.faqs ?? [];
    if (hasFaq && faqs.length) {
      jsonLd.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: stripHtml(f.answerHtml) },
        })),
      });
    }
  } else if (route?.kind === 'project' && route.project) {
    const p = route.project;
    title = p.metaTitle || withTemplate(`${p.name}${p.category ? ` — ${p.category}` : ''}`);
    description = p.metaDescription || p.summary || `${p.name}${p.category ? ` — ${p.category}` : ''}. A portfolio project by ${siteName}.`;
    noindex = noindex || Boolean(p.noindex);
    ogImage = p.cover?.url || ogImage;
    ogType = 'article';
    modified = p.updatedAt || null;
    crumbs.push({ name: 'Portfolio', path: '/portfolio' }, { name: p.name, path: `/portfolio/${p.slug}` });
    const work = {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: p.name,
      url: absolute(baseUrl, `/portfolio/${p.slug}`),
      creator: { '@id': orgId, '@type': 'Organization', name: brand.name },
    };
    if (p.summary) work.description = p.summary;
    if (p.category) work.genre = p.category;
    if (p.tags?.length) work.keywords = p.tags.join(', ');
    if (p.cover?.url) work.image = absolute(baseUrl, p.cover.url);
    if (p.updatedAt) work.dateModified = p.updatedAt;
    jsonLd.push(work);
  } else if (route?.kind === 'solution' && route.solution) {
    const s = route.solution;
    title = withTemplate(s.title);
    description = s.summary;
    crumbs.push({name:'Solutions', path:'/solutions'}, {name:s.title,path:`/solutions/${s.slug}`});
  } else if (route?.kind === 'service' && route.service) {
    const s = route.service;
    canonical = absolute(baseUrl, `/services/${s.slug}`);
    title = s.metaTitle || withTemplate(s.title);
    description = s.metaDescription || s.answerIntro || s.summary || description;
    noindex = noindex || Boolean(s.noindex);
    crumbs.push(...serviceBreadcrumbs(s,site));
    ogImage = s.image?.url || ogImage;
    modified = s.updatedAt || null;
    const serviceSchema = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: s.title,
      description: s.answerIntro || s.summary || undefined,
      url: absolute(baseUrl, `/services/${s.slug}`),
      provider: { '@id': orgId, '@type': 'Organization', name: brand.name },
      ...(s.image?.url ? {image:absolute(baseUrl,s.image.url)} : {}),
    };
    if (seo.internationalCoverage === true) serviceSchema.areaServed = organization.areaServed;
    if (priceLabel(s) !== 'Custom quote') {
      const unit = {hour:'HUR',month:'MON',project:null}[s.priceUnit];
      serviceSchema.offers = {'@type':'AggregateOffer',lowPrice:s.priceMin,highPrice:s.priceMax,priceCurrency:s.currency,url:serviceSchema.url,description:priceLabel(s),...(unit?{priceSpecification:{'@type':'UnitPriceSpecification',minPrice:s.priceMin,maxPrice:s.priceMax,priceCurrency:s.currency,unitCode:unit}}:{})};
    }
    jsonLd.push(serviceSchema);
    const faqs=visibleServiceFaqs(s);
    if(faqs.length)jsonLd.push({'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map(f=>({'@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:f.answer}}))});
  } else {
    title = withTemplate('Page not found');
    description = 'The page you are looking for could not be found.';
    noindex = true;
    canonical = '';
  }

  if (route?.kind !== 'notfound' && brand.name) jsonLd.unshift({'@context':'https://schema.org',...organization});
  if (crumbs.length && baseUrl) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: absolute(baseUrl, c.path),
      })),
    });
  }

  return {
    title: truncate(title, 110),
    description: truncate(description, 160),
    canonical: noindex ? '' : canonical,
    robots: noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    ogType,
    ogImage: ogImage ? absolute(baseUrl, ogImage) : '',
    siteName,
    modified,
    jsonLd: baseUrl && !noindex ? jsonLd : [],
    crumbs,
  };
}

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Flat list of tags, so server and browser render exactly the same set.
export function headTags(head) {
  const tags = [
    { tag: 'meta', attrs: { name: 'description', content: head.description } },
    { tag: 'meta', attrs: { name: 'robots', content: head.robots } },
    { tag: 'meta', attrs: { property: 'og:type', content: head.ogType } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: head.siteName } },
    { tag: 'meta', attrs: { property: 'og:title', content: head.title } },
    { tag: 'meta', attrs: { property: 'og:description', content: head.description } },
    { tag: 'meta', attrs: { name: 'twitter:card', content: head.ogImage ? 'summary_large_image' : 'summary' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: head.title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: head.description } },
  ];
  if (head.canonical) {
    tags.push({ tag: 'link', attrs: { rel: 'canonical', href: head.canonical } });
    tags.push({ tag: 'meta', attrs: { property: 'og:url', content: head.canonical } });
  }
  if (head.ogImage) {
    tags.push({ tag: 'meta', attrs: { property: 'og:image', content: head.ogImage } });
    tags.push({ tag: 'meta', attrs: { name: 'twitter:image', content: head.ogImage } });
  }
  if (head.modified) tags.push({ tag: 'meta', attrs: { property: 'og:updated_time', content: head.modified } });
  return tags.filter((t) => Object.values(t.attrs).every((v) => v !== '' && v !== undefined && v !== null));
}

export function renderHeadToString(head) {
  const parts = [`<title>${esc(head.title)}</title>`];
  for (const t of headTags(head)) {
    const attrs = Object.entries(t.attrs)
      .map(([k, v]) => `${k}="${esc(v)}"`)
      .join(' ');
    parts.push(`<${t.tag} ${attrs} data-head>`);
  }
  for (const item of head.jsonLd) {
    parts.push(`<script type="application/ld+json" data-head>${JSON.stringify(item).replace(/</g, '\\u003c')}</script>`);
  }
  return parts.join('\n    ');
}

export { stripHtml, truncate };
