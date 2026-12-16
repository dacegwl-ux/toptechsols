// Read-only preflight or post-upgrade report. Run on the existing database.
import { queryOne,closePool } from '../db.js';
import { readKeywordInventory,readEditedKeywordKeys } from '../services/keywordInventory.js';
import { planKeywordMap } from '../../../shared/keywordMap.js';
import { KEYWORD_MAP_UPGRADE } from './keyword-map.js';
import { keywordConflicts } from '../../../shared/contentDrafts.js';
try {
  if (!await queryOne("SELECT id FROM pages WHERE slug='home'")) throw new Error('Existing homepage is missing. Check the database configuration; do not reseed.');
  if (!await queryOne("SELECT name FROM content_upgrades WHERE name='2026-12-canonical-service-architecture-v1'")) throw new Error('Phase 1 upgrade is missing. Use the previous deployment instructions first.');
  const applied=Boolean(await queryOne('SELECT name FROM content_upgrades WHERE name=?',[KEYWORD_MAP_UPGRADE]));
  const entries=await readKeywordInventory();
  const plan=planKeywordMap(entries,await readEditedKeywordKeys());
  console.log(applied?'Keyword upgrade already recorded; report only.':'Keyword upgrade pending; proposed changes only.');
  console.table(plan.targets.map(t=>({path:t.path,planned:t.keyword,current:t.current??'(missing)',state:t.state,status:t.status??'',noindex:t.noindex??''})));
  console.log(`${plan.assignments.length} blank targets ${applied?'remain for manual review (the upgrade will not rerun)':'would be initialized'}.`);
  const conflicts=applied?keywordConflicts(entries):plan.conflicts;
  console.log('Exact normalized duplicate targets (including draft/legacy records):');
  console.table(conflicts.flatMap(c=>c.entries.map(e=>({keyword:c.keyword,path:e.path,status:e.status}))));
  console.log('No changes made.');
} catch(error) {console.error(error.message);process.exitCode=1;}
finally {await closePool();}
