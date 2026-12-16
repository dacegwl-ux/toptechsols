import { rateLimit } from 'express-rate-limit';

function limiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    limit: max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({ data: null, error: { code: 'rate_limited', message }, meta: null });
    },
  });
}

export function createLimiters(overrides = {}) {
  const o = {
    quote: { windowMs: 15 * 60_000, max: 5 },
    login: { windowMs: 15 * 60_000, max: 10 },
    token: { windowMs: 15 * 60_000, max: 10 },
    publicApi: { windowMs: 60_000, max: 300 },
    adminApi: { windowMs: 60_000, max: 600 },
    upload: { windowMs: 10 * 60_000, max: 60 },
    bulkUpload: { windowMs: 10 * 60_000, max: 300 },
    siteCheck: { windowMs: 15 * 60_000, max: 10 },
    ...overrides,
  };
  return {
    quote: limiter({ ...o.quote, message: 'Too many requests. Please wait a few minutes and try again.' }),
    login: limiter({ ...o.login, message: 'Too many sign-in attempts. Please wait and try again.' }),
    token: limiter({ ...o.token, message: 'Too many attempts. Please wait and try again.' }),
    publicApi: limiter({ ...o.publicApi, message: 'Too many requests. Please slow down.' }),
    adminApi: limiter({ ...o.adminApi, message: 'Too many requests. Please slow down.' }),
    upload: limiter({ ...o.upload, message: 'Too many uploads. Please wait and try again.' }),
    bulkUpload: limiter({ ...o.bulkUpload, message: 'Too many uploads. Please wait a few minutes and try again.' }),
    siteCheck: limiter({ ...o.siteCheck, message: 'You have run several checks in a short time. Please wait a few minutes and try again.' }),
  };
}
