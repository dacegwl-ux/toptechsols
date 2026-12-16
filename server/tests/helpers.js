import request from 'supertest';
import { createApp } from '../src/app.js';
import { query } from '../src/db.js';
import { hashPassword } from '../src/lib/security.js';

export const PASSWORD = 'Correct-Horse-Battery-9';
const HIGH = { windowMs: 60_000, max: 100_000 };
let appPromise;
let counter = 0;

// One shared app with rate limits relaxed (dedicated tests build their own app with strict limits).
export function getApp() {
  appPromise ??= createApp({ ssr: false, limits: { quote: HIGH, login: HIGH, token: HIGH, publicApi: HIGH, adminApi: HIGH, upload: HIGH } });
  return appPromise;
}

let passwordHash;
export async function createUser(role = 'editor', overrides = {}) {
  passwordHash ??= await hashPassword(PASSWORD);
  counter += 1;
  const email = overrides.email ?? `${role}-${Date.now()}-${counter}@example.test`;
  const result = await query('INSERT INTO admin_users (email, name, password_hash, role, active) VALUES (?,?,?,?,?)', [
    email,
    overrides.name ?? `Test ${role}`,
    passwordHash,
    role,
    overrides.active === false ? 0 : 1,
  ]);
  return { id: Number(result.insertId), email, role };
}

// Signs in and returns helpers that send the session cookie and CSRF token like the admin app does.
export async function signIn(role = 'super_admin', overrides = {}) {
  const app = await getApp();
  const user = overrides.user ?? (await createUser(role, overrides));
  const agent = request.agent(app);
  const res = await agent.post('/api/admin/auth/login').send({ email: user.email, password: PASSWORD });
  if (res.status !== 200) throw new Error(`Login failed in test helper: ${res.status} ${JSON.stringify(res.body)}`);
  let csrf = res.body.data.csrfToken;
  const send = (method) => (url) => agent[method](`/api/admin${url}`).set('X-CSRF-Token', csrf);
  return {
    user,
    agent,
    get csrf() {
      return csrf;
    },
    setCsrf: (t) => {
      csrf = t;
    },
    get: (url) => agent.get(`/api/admin${url}`),
    post: send('post'),
    put: send('put'),
    patch: send('patch'),
    del: send('delete'),
  };
}

export const validQuote = (overrides = {}) => ({
  fullName: 'Test Person',
  email: `person-${Date.now()}-${++counter}@example.test`,
  phone: '',
  projectType: 'Website Development',
  budgetRange: '',
  expectedLaunch: '',
  projectDetails: `I would like a new website for my business. Reference ${Date.now()}-${counter}.`,
  website: '',
  ...overrides,
});
