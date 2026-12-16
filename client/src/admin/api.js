// Small fetch wrapper for the admin API.
//  - Sends the session cookie (same origin) and the CSRF token on every mutation.
//  - Unwraps the { data, error, meta } envelope and throws ApiError on failure.

let csrfToken = '';
let onUnauthenticated = () => {};

export function setCsrfToken(token) {
  csrfToken = token || '';
}
export function setUnauthenticatedHandler(fn) {
  onUnauthenticated = fn;
}

export class ApiError extends Error {
  constructor(status, error) {
    super(error?.message || 'Something went wrong. Please try again.');
    this.status = status;
    this.code = error?.code || 'error';
    this.fields = error?.details?.fields || {};
    this.details = error?.details || {};
  }
}

async function request(method, path, { body, formData, raw = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (method !== 'GET') headers['X-CSRF-Token'] = csrfToken;
  let payload;
  if (formData) payload = formData;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(`/api/admin${path}`, { method, headers, body: payload, credentials: 'same-origin' });
  } catch {
    throw new ApiError(0, { code: 'network', message: 'Could not reach the server. Check your connection and try again.' });
  }
  if (raw && res.ok) return res;
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/login')) onUnauthenticated();
    throw new ApiError(res.status, json?.error);
  }
  return json;
}

export const api = {
  get: async (path) => (await request('GET', path)).data,
  list: async (path) => {
    const json = await request('GET', path);
    return { items: json.data, meta: json.meta };
  },
  post: async (path, body) => (await request('POST', path, { body: body ?? {} })).data,
  put: async (path, body) => (await request('PUT', path, { body })).data,
  patch: async (path, body) => (await request('PATCH', path, { body })).data,
  del: async (path) => (await request('DELETE', path)).data,
  upload: async (path, formData) => (await request('POST', path, { formData })).data,
  download: async (path) => request('GET', path, { raw: true }),
};

export const qs = (params) => {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
  const s = sp.toString();
  return s ? `?${s}` : '';
};
