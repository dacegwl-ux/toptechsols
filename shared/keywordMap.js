// Phase 5: editorial targets, not search-volume claims or meta-keyword tags.
// Canonical paths only. The 13 original industry targets are the first keyword
// in database/seeds/growth.js; the other two follow their existing industry titles.
import { keywordConflicts, normalizeKeyword } from './contentDrafts.js';

export const SERVICE_KEYWORDS = Object.freeze({
  'custom-software-development': 'custom software development services',
  'web-application-development': 'web app development company',
  'mobile-app-development': 'mobile app development services',
  'ecommerce-development': 'custom ecommerce development',
  'saas-development': 'SaaS development company',
  'mvp-development': 'MVP development for startups',
  'ai-automation': 'AI automation services',
  'cloud-devops': 'DevOps consulting services',
  'it-consulting-support': 'IT consulting for small business',
  'seo-services': 'technical SEO services',
  'digital-marketing': 'digital marketing agency for small business',
  'social-media-management': 'social media management services',
  'facebook-ads': 'Facebook ads management services',
  'instagram-ads': 'Instagram ads agency',
  'reels-production': 'short form video production services',
});
export const INDUSTRY_KEYWORDS = Object.freeze({
  'restaurant-website-design': 'restaurant website design',
  'salon-spa-website-design': 'salon website design',
  'education-website-development': 'school website design',
  'ecommerce-website-development': 'ecommerce website development',
  'healthcare-clinic-website-design': 'clinic website design',
  'real-estate-website-design': 'real estate website design',
  'startup-saas-website-design': 'saas website design',
  'small-business-website-design': 'small business website design',
  'professional-services-website-design': 'law firm website design',
  'fitness-gym-website-design': 'gym website design',
  'hotel-travel-website-design': 'hotel website design',
  'nonprofit-website-design': 'nonprofit website design',
  'portfolio-personal-brand-website': 'portfolio website design',
  'fintech-software-development': 'fintech software development',
  'manufacturing-website-development': 'manufacturing website development',
});
export const KEYWORD_TARGETS = Object.freeze([
  {type:'page', path:'/', keyword:'custom software development company', group:'Homepage'},
  ...Object.entries(SERVICE_KEYWORDS).map(([slug,keyword])=>({type:'service',path:`/services/${slug}`,keyword,group:'Service'})),
  ...Object.entries(INDUSTRY_KEYWORDS).map(([slug,keyword])=>({type:'page',path:`/${slug}`,keyword,group:'Industry'})),
].map(Object.freeze));
export const keywordEntryKey = entry => `${entry.type}:${entry.id}`;

// Keep existing values verbatim, even if they differ from the approved map.
// A recorded prior edit protects an explicitly cleared field as well. Unknown
// records are never recreated; a renamed/deleted target appears as missing.
export function planKeywordMap(entries, editedKeys = new Set()) {
  const byPath = new Map(entries.map(e=>[`${e.type}:${e.path}`,e]));
  const assignments = [];
  const targets = KEYWORD_TARGETS.map(target=>{
    const entry = byPath.get(`${target.type}:${target.path}`);
    if (!entry) return {...target,state:'missing',current:null};
    const current=entry.focusKeyword;
    let state='preserved';
    if (current === '') {
      if (editedKeys.has(keywordEntryKey(entry))) state='cleared';
      else {
        state='blank';
        assignments.push({type:entry.type,id:entry.id,path:entry.path,keyword:target.keyword});
      }
    } else if (normalizeKeyword(current)===normalizeKeyword(target.keyword)) state='aligned';
    return {...target,id:entry.id,current,state,status:entry.status,noindex:entry.noindex};
  });
  const planned = new Map(assignments.map(a=>[keywordEntryKey(a),a.keyword]));
  const projected = entries.map(e=>planned.has(keywordEntryKey(e))?{...e,focusKeyword:planned.get(keywordEntryKey(e))}:e);
  return {targets,assignments,conflicts:keywordConflicts(projected)};
}
