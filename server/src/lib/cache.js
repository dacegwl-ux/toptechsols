// In-process cache for published public content and rendered HTML.
// Any admin mutation calls invalidate(), which bumps the version and clears
// everything, so a publish is visible on the very next public request.

const store = new Map();
let version = 1;
const MAX_ENTRIES = 500;

export const cache = {
  get version() {
    return version;
  },
  async remember(key, loader) {
    // Public content and settings must respect DB publication times and other workers.
    if (/^(site$|settings$|sitemap$|redirects$|page:|service:|project:|html:)/.test(key)) return loader();
    if (store.has(key)) return store.get(key);
    const startedAt = version;
    const value = await loader();
    // Do not cache a value computed across an invalidation.
    if (startedAt === version) {
      if (store.size >= MAX_ENTRIES) store.delete(store.keys().next().value);
      store.set(key, value);
    }
    return value;
  },
  invalidate() {
    version += 1;
    store.clear();
  },
};
