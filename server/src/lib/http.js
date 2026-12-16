import { flattenZodErrors } from '../../../shared/quote.js';

// API conventions: every response is { data, error, meta }.
export class ApiError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const errors = {
  badRequest: (msg = 'The request could not be understood.', details) => new ApiError(400, 'bad_request', msg, details),
  unauthenticated: (msg = 'Please sign in to continue.') => new ApiError(401, 'unauthenticated', msg),
  forbidden: (msg = 'You do not have permission to do that.') => new ApiError(403, 'forbidden', msg),
  notFound: (msg = 'Not found.') => new ApiError(404, 'not_found', msg),
  conflict: (msg = 'That conflicts with existing data.', details) => new ApiError(409, 'conflict', msg, details),
  invalid: (msg = 'Please check the highlighted fields.', details) => new ApiError(422, 'validation_error', msg, details),
};

export function ok(res, data, meta = null, status = 200) {
  return res.status(status).json({ data, error: null, meta });
}

export function parse(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) throw errors.invalid('Please check the highlighted fields.', { fields: flattenZodErrors(result.error) });
  return result.data;
}

export function idParam(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw errors.notFound();
  return id;
}

export function pagination(queryParams, { defaultSize = 20, maxSize = 100 } = {}) {
  const page = Math.max(1, Number.parseInt(queryParams.page, 10) || 1);
  const pageSize = Math.min(maxSize, Math.max(1, Number.parseInt(queryParams.pageSize, 10) || defaultSize));
  return { page, pageSize, offset: (page - 1) * pageSize };
}

export const pageMeta = ({ page, pageSize }, total) => ({ page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) });
