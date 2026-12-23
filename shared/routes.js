import { canonicalServiceLink } from './serviceArchitecture.js';
import { ARCHITECTURE_STAGES, PROCESS_STEPS } from './journeyContent.js';
import { findSolution } from './solutionCatalog.js';

// Maps a public pathname to the content it needs. Used by the Express SSR
// layer (direct DB access) and by the browser (REST calls) so both always agree.

export function normalizePath(pathname) {
  let p = String(pathname || '/')
    .split('?')[0]
    .split('#')[0];
  // Collapse repeated slashes and backslashes so a path like "//evil.com/" can never
  // become a protocol-relative redirect to another site.
  p = p.replace(/[\\/]+/g, '/');
  if (!p.startsWith('/')) p = `/${p}`;
  if (p.length > 1 && p.endsWith('/')) p = p.replace(/\/+$/, '');
  return p || '/';
}

export const PUBLIC_VIEW_SOURCES = { solutions: 'services', 'custom-solutions': 'services', technology: 'about', process: 'about', challenges: 'home' };

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function resolveRoute(pathname) {
  const path = normalizePath(canonicalServiceLink(pathname));
  if (path === '/') return { kind: 'page', slug: 'home', path };
  const parts = path.slice(1).split('/');
  if (parts.length === 1 && SLUG.test(parts[0]) && parts[0] !== 'home' && !(parts[0].startsWith('solution-') && findSolution(parts[0].slice(9)))) {
    return { kind: 'page', slug: parts[0], path };
  }
  if (parts.length === 2 && parts[0] === 'portfolio' && SLUG.test(parts[1])) {
    return { kind: 'project', slug: parts[1], path };
  }
  if (parts.length === 2 && parts[0] === 'services' && SLUG.test(parts[1])) {
    return { kind: 'service', slug: parts[1], path };
  }
  return { kind: 'notfound', slug: null, path };
}

export function apiPathForRoute(route) {
  if (route.kind === 'page') return `/api/public/pages/${route.slug}`;
  if (route.kind === 'solution') return `/api/public/solutions/${route.slug}`;
  if (route.kind === 'project') return `/api/public/projects/${route.slug}`;
  if (route.kind === 'service') return `/api/public/services/${route.slug}`;
  return null;
}

export function pagePath(slug) {
  return slug === 'home' ? '/' : slug.startsWith('solution-') && findSolution(slug.slice(9)) ? `/solutions/${slug.slice(9)}` : `/${slug}`;
}

export function isSlug(value) {
  return typeof value === 'string' && value.length <= 190 && SLUG.test(value);
}

export function slugify(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036F]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

// Virtual detail views reuse published CMS sections; no data migration or destructive seed is required.
// This helper runs in the common server resolver, used by both SSR and the REST API.
export function pageForPublicView(page, pathname) {
  const slug = normalizePath(pathname).slice(1);
  if (!Object.hasOwn(PUBLIC_VIEW_SOURCES, slug)) return page;
  const definitions = {
    solutions: ['Solutions', 'Everything your business needs to grow.', 'Explore our full-stack software development and digital solutions.'],
    'custom-solutions': ['Customized software', 'Your business is unique. Your software should be too.', 'Explore software systems built around your workflows.'],
    technology: ['Technology stack', 'From frontend to backend. Everything connected.', 'Our published technology stack and full-stack development capabilities.'],
    process: ['Development process', 'From your idea to a fully functional product.', 'Our approach to planning, building, testing and launching digital products.'],
    challenges: ['Business challenges', 'What’s holding your business back?', 'Choose a challenge and find an appropriate starting point.'],
  };
  const [title, heading, intro] = definitions[slug];
  const header = { id: 'view-header', type: 'page_header', data: { eyebrow: title, heading, intro } };
  const grid = (items) => ({ id: 'view-grid', type: 'link_grid', data: { heading:'', intro:'', items:items.map(([title,text,icon,url])=>({title,text,icon,url})) } });
  let content;
  if (slug==='solutions') content=[{id:'solutions',type:'solution_grid',data:{heading:'Explore all solutions',intro:'',tone:'light'}}];
  else if (slug==='custom-solutions') content=[grid([
    ['ERP systems','Unify financial and operational workflows.','layers','/services/custom-software-development'],
    ['CRM platforms','Manage relationships and follow-up.','user','/services/custom-software-development'],
    ['Inventory management','Track stock and orders.','shopping-cart','/services/custom-software-development'],
    ['Booking and appointment systems','Manage appointments and availability.','calendar','/services/web-application-development'],
    ['Business administration portals','Manage roles, reports and approvals.','layers','/services/custom-software-development'],
    ['Customer management platforms','Give customers access to their information.','user','/services/web-application-development'],
    ['Learning management systems','Manage users, roles and operational information.','monitor-code','/services/web-application-development'],
    ['Custom SaaS products','Plan a purpose-built application for your users.','code','/services/saas-development'],
    ['AI-powered assistants','Explore practical business automation.','sparkles','/services/ai-automation'],
  ])];
  else if (slug==='challenges') content=[grid([
    ['My website is not generating customers','Improve the customer journey and website structure.','monitor-code','/solutions'],
    ['My business is not ranking on Google','Find search and performance improvements.','search','/free-website-audit'],
    ['My website is slow and outdated','Identify technical and usability issues.','rocket','/free-website-audit'],
    ['My processes are inefficient','Explore connected business systems.','layers','/custom-solutions'],
    ['I want customized business software','Discuss a system built for your business.','code','/services/custom-software-development'],
    ['I want to use AI in my business','Explore automation possibilities.','sparkles','/services/ai-automation'],
  ])];
  else if (slug==='technology') content=[{id:'architecture',type:'architecture_diagram',data:{heading:'Full-stack architecture',intro:'Illustrative architecture; the technology stack is selected for each project.',items:ARCHITECTURE_STAGES}},...(page.sections||[]).filter(s=>s.visible!==false && s.type==='tools')];
  else if (slug==='process') content=[{id:'roadmap',type:'process_roadmap',data:{heading:'Six steps from idea to launch',steps:PROCESS_STEPS}}];
  else content=[];
  if (!content.length) content=[grid([['Explore our capabilities','View the company and service information.','code','/about']])];
  const cta = { id:'view-cta', type:'cta_banner', data:{heading:'Ready to get started?',text:'Tell us your goals and we’ll discuss a suitable technology approach.',cta:{label:'Book a Free Consultation',url:'/free-consultation'}} };
  return {...page, slug, title, category:'', metaTitle:`${title} | TopTechSolutions`, metaDescription:intro, canonicalUrl:'',sections:[header,...content,cta]};
}

// Legacy homepage anchors previously used by published CMS content and bookmarks.
const HOME_ANCHORS = {quote:'/contact',services:'/solutions',portfolio:'/portfolio',about:'/about',process:'/process',tools:'/technology',packages:'/packages',industries:'/industries',blog:'/blog',audit:'/free-website-audit',consultation:'/free-consultation'};
export function legacyHomeDestination(url) {
  const match = /^\/#([a-z-]+)$/.exec(String(url || ''));
  return match && Object.hasOwn(HOME_ANCHORS,match[1]) ? HOME_ANCHORS[match[1]] : url;
}
