// Minimal structured logger (JSON lines). Never pass secrets or request bodies to it.
const SILENT = process.env.NODE_ENV === 'test' && !process.env.DEBUG_LOGS;

function write(level, event, fields) {
  if (SILENT) return;
  const line = JSON.stringify({ time: new Date().toISOString(), level, event, ...fields });
  if (level === 'error') console.error(line);
  else console.log(line);
}

export const logger = {
  info: (event, fields = {}) => write('info', event, fields),
  warn: (event, fields = {}) => write('warn', event, fields),
  error: (event, fields = {}) => write('error', event, fields),
};
