import { robotsText } from '../../../shared/technicalSeo.js';
import { getAllSettings } from './settings.js';
import { getSite, getPublishedPage, listSitemapEntries } from './content.js';
import { stripHtml } from '../../../shared/seo.js';
import { pagePath } from '../../../shared/routes.js';

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

// Built from the database on demand: reflects exactly what is published and indexable right now.
export async function buildSitemapXml() {
  const settings = await getAllSettings();
  const blocked = settings.seo.robotsPolicy === 'noindex' || settings.maintenance.enabled;
  const entries = blocked ? [] : await listSitemapEntries();
  const urls = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${xml(`${settings.seo.baseUrl}${e.path === '/' ? '/' : e.path}`)}</loc>${e.lastmod ? `\n    <lastmod>${e.lastmod.slice(0, 10)}</lastmod>` : ''}\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

// robots.txt is a crawling hint, not access control: /admin and /api/admin are protected by authentication.
export async function buildRobotsTxt() {
  const settings = await getAllSettings();
  return robotsText(settings.seo,settings.maintenance.enabled);
}

// llms.txt is an informal, non-standard convention. It is generated only from published,
// visible content and carries no guarantee of use by any AI system.
export async function buildLlmsTxt() {
  const settings = await getAllSettings();
  if (settings.seo.robotsPolicy === 'noindex' || settings.maintenance.enabled) return '';
  const site = await getSite();
  const base = settings.seo.baseUrl;
  const lines = [`# ${site.brand.name}${site.brand.tagline ? ` — ${site.brand.tagline}` : ''}`, ''];
  const description = site.seo.defaultDescription || site.brand.description;
  if (description) lines.push(`> ${description}`, '');
  const entries = await listSitemapEntries();
  const pages = [];
  let hasVisibleFaq=false;
  for (const e of entries) {
    if (e.path.startsWith('/portfolio/') || e.path.startsWith('/services/')) continue;
    const slug = e.path === '/' ? 'home' : e.path.startsWith('/solutions/') ? `solution-${e.path.split('/')[2]}` : e.path.slice(1);
    const page = await getPublishedPage(slug);
    if (page) {
      if(slug!=='home' && page.sections.some(s=>s.visible!==false&&s.type==='faq'))hasVisibleFaq=true;
      pages.push(`- [${page.title}](${base}${pagePath(slug)})${page.metaDescription ? `: ${page.metaDescription}` : ''}`);
    }
  }
  if (pages.length) lines.push('## Pages', ...pages, '');
  const indexableServices = site.services.filter(s=>entries.some(e=>e.path===`/services/${s.slug}`));
  if (indexableServices.length) {
    lines.push('## Services', ...indexableServices.map((s) => `- [${s.title}](${base}/services/${s.slug})${s.summary ? `: ${s.summary}` : ''}`), '');
  }
  if (hasVisibleFaq && site.faqs.length) {
    lines.push('## Frequently asked questions');
    for (const f of site.faqs) lines.push(`- ${f.question} ${stripHtml(f.answerHtml)}`);
    lines.push('');
  }
  return lines.join('\n');
}
