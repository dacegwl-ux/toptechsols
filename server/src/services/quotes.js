import { query } from '../db.js';
import { getSetting } from './settings.js';
import { logger } from '../lib/logger.js';

// Applies the retention policy from Settings → Data retention.
//  - Soft-deleted quotes are purged after purgeDeletedAfterDays.
//  - If quoteRetentionDays > 0, closed and spam quotes older than that are purged.
// Notes are removed with their quote (ON DELETE CASCADE).
export async function applyRetention() {
  const retention = await getSetting('retention');
  const purgedDeleted = await query('DELETE FROM quote_requests WHERE deleted_at IS NOT NULL AND deleted_at < (UTC_TIMESTAMP() - INTERVAL ? DAY)', [
    String(retention.purgeDeletedAfterDays),
  ]);
  let purgedOld = { affectedRows: 0 };
  if (retention.quoteRetentionDays > 0) {
    purgedOld = await query("DELETE FROM quote_requests WHERE status IN ('closed','spam') AND updated_at < (UTC_TIMESTAMP() - INTERVAL ? DAY)", [
      String(retention.quoteRetentionDays),
    ]);
  }
  const result = { purgedDeleted: purgedDeleted.affectedRows, purgedOld: purgedOld.affectedRows, retention };
  logger.info('retention_applied', { purgedDeleted: result.purgedDeleted, purgedOld: result.purgedOld });
  return result;
}
