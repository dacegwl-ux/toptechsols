// Article card images bundled with the site (database/seeds/assets/articles/articles-<slug>.webp).
// Runs on every start: each image is placed once on its article (the card image on the blog and
// the social sharing image), and recorded so a cover changed later in the admin is never
// overwritten. An article that does not exist yet gets its image on the first start after it does.
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { query, queryOne } from '../db.js';
import { createAsset } from '../services/media.js';
import { IMAGE_SLOT_CATALOG } from '../../../shared/imageSlotCatalog.js';

const SETTING = 'bundled_article_covers';
const DIR = () => path.join(config.paths.seeds, 'assets', 'articles');

export async function placeArticleCovers({ log = () => {} } = {}) {
  let files;
  try {
    files = (await fs.readdir(DIR())).filter((f) => /^articles-[a-z0-9-]+\.(webp|png|jpe?g)$/.test(f)).sort();
  } catch {
    return 0;
  }
  const row = await queryOne('SELECT value_json FROM settings WHERE setting_key = ?', [SETTING]);
  const done = row ? JSON.parse(row.value_json || '{}') : {};
  let placed = 0;
  for (const file of files) {
    const key = file.replace(/\.[a-z]+$/, '');
    if (done[key] === file) continue;
    const slot = IMAGE_SLOT_CATALOG.find((s) => s.key === key);
    const slug = slot?.slug || key.replace(/^articles-/, '');
    const page = await queryOne('SELECT id, title FROM pages WHERE slug = ?', [slug]);
    if (!page) continue;
    const title = `Article cover: ${slug}`;
    const existing = await queryOne('SELECT id FROM media_assets WHERE title = ? AND deleted_at IS NULL ORDER BY id LIMIT 1', [title]);
    const mediaId = existing
      ? Number(existing.id)
      : await createAsset(await fs.readFile(path.join(DIR(), file)), { originalName: file, title, altText: slot?.card || page.title });
    await query('UPDATE pages SET og_media_id = ? WHERE id = ?', [mediaId, page.id]);
    done[key] = file;
    await query(
      'INSERT INTO settings (setting_key, value_json) VALUES (?, ?) ON DUPLICATE KEY UPDATE value_json = VALUES(value_json)',
      [SETTING, JSON.stringify(done)],
    );
    placed += 1;
    log(`article cover: ${slug}`);
  }
  return placed;
}
