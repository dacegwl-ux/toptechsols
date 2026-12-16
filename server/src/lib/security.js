import crypto from 'node:crypto';
import { argon2id, argon2Verify } from 'hash-wasm';
import { config } from '../config.js';

// Argon2id with OWASP-recommended minimums (19 MiB memory, 2 iterations).
// hash-wasm runs Argon2 as WebAssembly: no native binary, so it works on hosts with an older glibc
// (e.g. Hostinger managed Node.js). Output is the standard PHC string ($argon2id$v=19$m=…).
const ARGON_OPTIONS = { parallelism: 1, iterations: 2, memorySize: 19456, hashLength: 32, outputType: 'encoded' };

export const UNUSABLE_PASSWORD = '!';

export function hashPassword(password) {
  return argon2id({ ...ARGON_OPTIONS, password, salt: crypto.randomBytes(16) });
}

export async function verifyPassword(hash, password) {
  if (!hash || hash === UNUSABLE_PASSWORD) return false;
  try {
    return await argon2Verify({ password, hash });
  } catch {
    return false;
  }
}

// Used to make unknown-user logins take as long as real ones (no user enumeration by timing).
let dummyHash;
export async function burnPasswordTime(password) {
  dummyHash ??= await hashPassword(crypto.randomBytes(16).toString('hex'));
  await verifyPassword(dummyHash, password);
}

export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('hex');
export const sha256 = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');

export function safeEqual(a, b) {
  const ba = Buffer.from(String(a ?? ''));
  const bb = Buffer.from(String(b ?? ''));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

// IP addresses are stored only as a salted hash (enough for abuse correlation, not for identification).
export const hashIp = (ip) => sha256(`${config.ipHashSalt}:${ip ?? ''}`);

export function passwordProblems(password) {
  const problems = [];
  if (typeof password !== 'string' || password.length < 12) problems.push('Use at least 12 characters.');
  if (typeof password === 'string' && password.length > 200) problems.push('Use 200 characters or fewer.');
  if (typeof password === 'string' && !/[a-z]/i.test(password)) problems.push('Include at least one letter.');
  if (typeof password === 'string' && !/[^a-z]/i.test(password)) problems.push('Include at least one number or symbol.');
  return problems;
}
