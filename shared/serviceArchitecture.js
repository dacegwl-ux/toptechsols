// Phase 1: one canonical destination for each former solution detail page.
// Keep the legacy URLs as permanent redirects, never as alternate content pages.
export const SOLUTION_SERVICE_SLUGS = Object.freeze({
  'custom-software': 'custom-software-development',
  'web-applications': 'web-application-development',
  'mobile-apps': 'mobile-app-development',
  'ai-automation': 'ai-automation',
  ecommerce: 'ecommerce-development',
  'seo-performance': 'seo-services',
  'cloud-devops': 'cloud-devops',
  'digital-marketing': 'digital-marketing',
});
export const SERVICE_ALIASES = Object.freeze({
  ...Object.fromEntries(Object.entries(SOLUTION_SERVICE_SLUGS).map(([from, to]) => [`/solutions/${from}`, `/services/${to}`])),
  '/services/e-commerce-solutions': '/services/ecommerce-development',
});
export const MARKETING_CHILDREN = ['facebook-ads', 'instagram-ads', 'reels-production', 'social-media-management'];
export const servicePath = slug => `/services/${slug}`;
const split = url => {const match = /^([^?#]*)(.*)$/.exec(url); return [match[1].replace(/\/+$/, '') || '/', match[2]];};
const local = url => typeof url === 'string' && /^\/(?!\/)/.test(url) && !url.includes('\\');
export function sameOriginPath(url, baseUrl) {
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url) || !baseUrl) return url;
  try { const target=new URL(url); return target.origin===new URL(baseUrl).origin && !target.username && !target.password ? target.pathname+target.search+target.hash : url; } catch { return url; }
}
export function canonicalServiceLink(url) {
  if (!local(url)) return url;
  const [path, suffix] = split(url);
  return Object.hasOwn(SERVICE_ALIASES,path) ? SERVICE_ALIASES[path] + suffix : url;
}
// Resolve internal chains without issuing intermediate HTTP redirects. Return null
// on cycles; callers never redirect into a loop. Do not follow external URLs.
export function finalRedirect(path, redirects) {
  const first = redirects.get(path);
  if (!first) return undefined;
  const seen = new Set([path]);
  let current = first;
  let status = first.status;
  while (local(current.to)) {
    const [next, suffix] = split(current.to);
    if (seen.has(next)) return null;
    seen.add(next);
    const following = redirects.get(next);
    if (!following) return { to: next + suffix, status };
    // Preserve an explicit destination query or fragment when following a chain.
    const [, nextSuffix] = split(following.to);
    current = { ...following, to: following.to + (nextSuffix ? '' : suffix) };
    if (following.status !== 301) status = 302;
  }
  // Reject hash-only or malformed local targets instead of sending a loop.
  if (!/^(?:https?:\/\/|mailto:|tel:)/i.test(current.to || '') || /[\r\n\\]/.test(current.to || '')) return null;
  return { to: current.to, status };
}
// For CMS navigation and rich text. Redirect sources are not public pages.
export function publicDestination(url, redirects = {}, baseUrl) {
  url=sameOriginPath(url,baseUrl);
  if (!local(url)) return url;
  const [path, suffix] = split(url);
  const destination = Object.hasOwn(redirects,path) ? redirects[path] : undefined;
  if (destination === null) return '';
  return destination ? destination + (/[?#]/.test(destination) ? '' : suffix) : canonicalServiceLink(url);
}
export function uniqueNavigation(items) {
  const seen = new Set();
  return items.filter(item => { if (seen.has(item.url)) return false; seen.add(item.url); return true; });
}
export function parseRelatedPaths(text) {
  return [...new Set(String(text || '').split(/\s+/).filter(Boolean))];
}
export function validRelatedPath(path) {
  return /^\/(?:portfolio\/)?[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path) && !/^\/(?:admin|api|media|assets)$/.test(path);
}
// Starter editorial suggestions, not claims that work was delivered. Existing
// project/industry/article records must be published before links are exposed.
export const STARTER_RELATED = {
  'custom-software-development': ['/manufacturing-website-development','/fintech-software-development','/why-your-business-needs-a-custom-web-app','/portfolio/uzengu-english-learning'],
  'web-application-development': ['/education-website-development','/small-business-website-design','/building-scalable-web-applications','/portfolio/uzengu-english-learning','/portfolio/lernede'],
  'mobile-app-development': ['/education-website-development','/fintech-software-development','/building-scalable-web-applications'],
  'ai-automation': ['/manufacturing-website-development','/small-business-website-design','/how-to-use-chatgpt-for-business'],
  'cloud-devops': ['/startup-saas-website-design','/cloud-solutions-for-growing-businesses','/website-maintenance-checklist'],
  'it-consulting-support': ['/small-business-website-design','/website-maintenance-checklist','/what-to-prepare-before-hiring-a-web-developer'],
  'ecommerce-development': ['/ecommerce-website-development','/how-to-plan-an-ecommerce-website'],
  'seo-services': ['/small-business-website-design','/how-to-rank-your-website-on-google','/google-search-console-guide'],
  'digital-marketing': ['/ecommerce-website-development','/small-business-website-design','/facebook-and-instagram-ads-guide'],
  'facebook-ads': ['/ecommerce-website-development','/facebook-and-instagram-ads-guide'],
  'instagram-ads': ['/ecommerce-website-development','/facebook-and-instagram-ads-guide'],
  'reels-production': ['/ecommerce-website-development','/salon-spa-website-design','/facebook-and-instagram-ads-guide'],
  'social-media-management': ['/small-business-website-design','/salon-spa-website-design','/facebook-and-instagram-ads-guide'],
  'saas-development': ['/startup-saas-website-design','/building-scalable-web-applications'],
  'mvp-development': ['/startup-saas-website-design','/what-to-prepare-before-hiring-a-web-developer'],
};

export function serviceBreadcrumbs(service, site) {
  const parent = (site?.services || []).find(s=>s.id===service.parentServiceId && s.id!==service.id);
  return [{name:'Services',path:'/solutions'}, ...(parent ? [{name:parent.title,path:servicePath(parent.slug)}] : []), {name:service.title,path:servicePath(service.slug)}];
}

// A preflight is deliberately read-only. Allow replacement of the precise old
// starter e-commerce redirect; every other administrator conflict is explicit.
export function planServiceRedirects(rows, baseUrl) {
  const bySource = new Map(rows.map(row=>[row.from_path,row]));
  const proposed = new Map(rows.filter(row=>row.active).map(row=>[row.from_path,{to:sameOriginPath(row.to_url,baseUrl),status:Number(row.status_code)}]));
  const changes=[];
  for(const [from,to] of Object.entries(SERVICE_ALIASES)) {
    const old=bySource.get(from);
    const starter=from==='/services/e-commerce-solutions' && old?.to_url==='/services/web-application-development' && Number(old.status_code)===301 && Boolean(old.active);
    if(old && !starter && (sameOriginPath(old.to_url,baseUrl)!==to || Number(old.status_code)!==301 || !old.active)) throw new Error(`Phase 1 redirect conflict at ${from}. Existing administrator setting retained; review before retrying.`);
    proposed.set(from,{to,status:301});
    if(!old) changes.push({from,to});
    else if(starter) changes.push({from,to,id:old.id});
  }
  for(const [from,to] of Object.entries(SERVICE_ALIASES)) {
    const end=finalRedirect(from,proposed);
    if(!end || end.to!==to || end.status!==301) throw new Error(`Phase 1 destination ${to} has a conflicting redirect. Review before retrying.`);
  }
  // Report unrelated active loops too: the deployment should not introduce a
  // redirect architecture while known loops remain in the database.
  for(const from of proposed.keys()) if(finalRedirect(from,proposed)===null) throw new Error(`Existing redirect cycle at ${from}. Review before retrying.`);
  return changes;
}

export function buildRelatedContent(liveServices,relatedTargets,publicRedirects={}) {
  const relatedContent = {};
  const addRelated = (from,to,title,kind)=>{
    const list=relatedContent[from] ??= [];
    if(!list.some(item=>item.path===to)) list.push({path:to,title,kind});
  };
  for (const service of liveServices) {
    const from=`/services/${service.slug}`;
    for(const requested of parseRelatedPaths(service.related_paths)) {
      const to=publicDestination(requested,publicRedirects);
      const target=relatedTargets[to];
      if(!target || !Object.hasOwn(relatedTargets,to)) continue;
      addRelated(from,to,target.title,target.kind);
      addRelated(to,from,service.title,'Related service');
    }
    const parent=liveServices.find(p=>Number(p.id)===Number(service.parent_service_id));
    if(parent && parent.id!==service.id) {
      const to=`/services/${parent.slug}`;
      addRelated(from,to,parent.title,'Parent service');
      addRelated(to,from,service.title,'Specialist service');
    }
  }

  return relatedContent;
}
