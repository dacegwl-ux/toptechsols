import { query } from '../db.js';
import { readKeywordInventory,readEditedKeywordKeys } from '../services/keywordInventory.js';
import { planKeywordMap } from '../../../shared/keywordMap.js';
import { editorialDefaults } from '../../../shared/serviceEditorial.js';

export const KEYWORD_MAP_UPGRADE='2026-12-international-keyword-map-v1';

// Runs inside the existing upgrade transaction and ledger. Never updates a
// non-empty keyword, a recorded clear, a slug, status or revision. Preserve
// modification timestamps for internal-only changes.
export async function upgradeKeywordMap(conn) {
  const entries=await readKeywordInventory(conn,{lock:true});
  const edited=await readEditedKeywordKeys(conn);
  const plan=planKeywordMap(entries,edited);
  for (const item of plan.assignments) {
    const table=item.type==='service'?'services':'pages';
    await query(`UPDATE ${table} SET focus_keyword=?,updated_at=updated_at WHERE id=? AND BINARY focus_keyword=BINARY ''`,[item.keyword,item.id],conn);
  }
  // The Phase 4 answer was a source fallback when answer_intro is NULL.
  // Add the British equivalent to that fallback only; explicit custom text
  // (including an intentionally blank answer) is never replaced. This is a
  // visible editorial change, so advance the public modification timestamp.
  await query("UPDATE services SET answer_intro=?,public_updated_at=UTC_TIMESTAMP() WHERE slug=? AND answer_intro IS NULL",[editorialDefaults('custom-software-development').answerIntro,'custom-software-development'],conn);
  // No keyword conflicts are silently 'fixed'. Review in Admin > SEO.
}
