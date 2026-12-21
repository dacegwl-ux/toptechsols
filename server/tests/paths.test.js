import { describe, expect, it } from 'vitest';
import { normalizePath } from '../../shared/routes.js';

describe('normalizePath', () => {
  it('drops trailing slashes', () => {
    expect(normalizePath('/services/')).toBe('/services');
    expect(normalizePath('/')).toBe('/');
  });
  it('never yields a protocol-relative path (open redirect)', () => {
    for (const p of ['//evil.com/', '///evil.com', '/\\evil.com/', '\\\\evil.com']) {
      const out = normalizePath(p);
      expect(out.startsWith('//')).toBe(false);
      expect(out).toBe('/evil.com');
    }
  });
});
