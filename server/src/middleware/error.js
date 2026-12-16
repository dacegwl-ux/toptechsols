import { ApiError } from '../lib/http.js';
import { logger } from '../lib/logger.js';

export function apiNotFound(req, res) {
  res.status(404).json({ data: null, error: { code: 'not_found', message: 'Not found.' }, meta: null });
}

// Central error handler: safe, generic messages for anything unexpected.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = 500;
  let code = 'server_error';
  let message = 'Something went wrong on our side. Please try again.';
  let details;

  if (err instanceof ApiError) {
    ({ status, code, message, details } = err);
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    code = 'bad_request';
    message = 'The request body is not valid JSON.';
  } else if (err?.type === 'entity.too.large' || err?.code === 'LIMIT_FILE_SIZE') {
    status = 413;
    code = 'payload_too_large';
    message = 'The request or file is too large.';
  } else if (err?.name === 'MulterError') {
    status = 400;
    code = 'bad_request';
    message = 'The upload could not be processed.';
  } else if (err?.code === 'ER_DUP_ENTRY') {
    status = 409;
    code = 'conflict';
    message = 'A record with the same unique value already exists.';
  } else if (err?.code === 'ER_ROW_IS_REFERENCED_2' || err?.code === 'ER_ROW_IS_REFERENCED') {
    status = 409;
    code = 'conflict';
    message = 'This item is still referenced by other content and cannot be removed.';
  }

  if (status >= 500) {
    logger.error('unhandled_error', { path: req.path, method: req.method, name: err?.name, code: err?.code, message: err?.message, stack: err?.stack });
  }
  if (res.headersSent) return;

  const wantsJson = req.path.startsWith('/api/') || req.accepts(['html', 'json']) === 'json';
  if (wantsJson) {
    res.status(status).json({ data: null, error: { code, message, ...(details ? { details } : {}) }, meta: null });
  } else {
    res.status(status).type('html').send(`<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Error</title><p>${message}</p>`);
  }
}
