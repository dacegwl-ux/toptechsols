// Read-only preflight for an existing site. No migrations, seed or content writes.
import { query, queryOne, closePool } from '../db.js';
import { planServiceRedirects, SOLUTION_SERVICE_SLUGS, MARKETING_CHILDREN } from '../../../shared/serviceArchitecture.js';
try {
  const [redirects,services,pages,settings,baseline]=await Promise.all([
    query('SELECT id,from_path,to_url,status_code,active FROM redirects'),
    query('SELECT slug,title,status FROM services ORDER BY slug'),
    query("SELECT slug,title,published_revision_id,published_at,draft_dirty FROM pages WHERE slug LIKE 'solution-%' OR slug IN ('solutions','services')"),
    queryOne("SELECT value_json FROM settings WHERE setting_key='seo'"),
    queryOne("SELECT name FROM content_upgrades WHERE name='2026-12-distinct-header-solutions-services-v1'"),
  ]);
  if(!baseline) throw new Error('Expected previous navigation upgrade is missing. Verify the production database baseline before proceeding.');
  const changes=planServiceRedirects(redirects,settings ? JSON.parse(settings.value_json).baseUrl : undefined);
  console.log('Redirect actions (read-only):',JSON.stringify(changes,null,2));
  console.table([...new Set([...Object.values(SOLUTION_SERVICE_SLUGS),'saas-development','mvp-development','it-consulting-support',...MARKETING_CHILDREN])].map(slug=>({slug,status:services.find(s=>s.slug===slug)?.status || 'missing — review'})));
  console.table(pages.map(p=>({slug:p.slug,title:p.title,published:Boolean(p.published_revision_id),draftChanges:Boolean(p.draft_dirty),publishedAt:p.published_at})));
  console.log('Review missing/draft destinations and legacy solution edits before deployment. Existing records will not be overwritten or deleted.');
  console.log('Preflight passed. No changes made.');
} catch(error) { console.error(error.message); process.exitCode=1; }
finally { await closePool(); }
