// Applies the quote data-retention policy once (the server also runs it daily).
import { closePool } from '../db.js';
import { applyRetention } from '../services/quotes.js';

applyRetention()
  .then((r) => console.log(`Retention applied: ${r.purgedDeleted} deleted quote(s) purged, ${r.purgedOld} expired quote(s) purged.`))
  .catch((err) => {
    console.error(`Retention failed: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => closePool());
