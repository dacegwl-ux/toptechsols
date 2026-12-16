import { publicDestination } from './serviceArchitecture.js';
import { legacyHomeDestination, normalizePath } from './routes.js';
export function isPublicLink(site, url) {
  if (!url) return false;
  const value = publicDestination(legacyHomeDestination(String(url)), site?.publicRedirects,site?.seo?.baseUrl);
  if (!value) return false;
  if (!value.startsWith('/') || value.startsWith('//')) return true;
  return !Array.isArray(site?.publicPaths) || site.publicPaths.includes(normalizePath(value));
}
export const publicationStatus = (revision, date, now = Date.now()) => !revision ? 'draft' : date && new Date(date).getTime() > now ? 'scheduled' : 'published';
export const publicationTime = (base, index, days = 2) => new Date(new Date(base).getTime() + index * days * 86400000);
