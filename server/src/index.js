import { notifyIndexNow } from './services/indexnow.js';
import { config } from './config.js';
import { createApp } from './app.js';
import { closePool, query } from './db.js';
import { logger } from './lib/logger.js';
import { applyRetention } from './services/quotes.js';

const app = await createApp();

try {
  await query('SELECT 1');
} catch (err) {
  logger.error('database_unreachable', { code: err.code, message: err.message });
}

const server = app.listen(config.port, config.host, () => {
  logger.info('server_started', { url: `http://${config.host}:${config.port}`, env: config.env });
});

// Data-retention job: once shortly after start, then every 24 hours.
const runRetention = () => applyRetention().catch((err) => logger.error('retention_failed', { message: err.message }));
const retentionStart = setTimeout(runRetention, 60_000);
const retentionTimer = setInterval(runRetention, 24 * 3_600_000);
retentionStart.unref();
retentionTimer.unref();

// Periodic publication reconciliation catches future scheduled release times.
let indexNowRunning=false;
const runIndexNow=async()=>{if(indexNowRunning)return;indexNowRunning=true;try{await notifyIndexNow();}catch(err){logger.warn('indexnow_failed',{code:err.code||err.name});}finally{indexNowRunning=false;}};
const indexNowStart=setTimeout(runIndexNow,120_000);
const indexNowTimer=setInterval(runIndexNow,300_000);
indexNowStart.unref();indexNowTimer.unref();

let closing = false;
async function shutdown(signal) {
  if (closing) return;
  closing = true;
  logger.info('server_stopping', { signal });
  clearInterval(retentionTimer);
  clearTimeout(indexNowStart);clearInterval(indexNowTimer);
  server.close(async () => {
    await app.locals.close?.();
    await closePool();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
