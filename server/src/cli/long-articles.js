// Long-form article bodies bundled with the site (database/seeds/articles/<slug>.html):
// quick answer, key-facts table, sections with images and an FAQ, about 6–7 minutes to read.
// An article body is replaced only while it is still short (under MIN_WORDS words), so an
// article that has since been written at length in the admin is never overwritten.
// (An admin edit that keeps the quick-answer box at the top counts as a bundled version.)
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { queryOne, query } from '../db.js';

const MIN_WORDS = 800;
const DIR = () => path.join(config.paths.seeds, 'articles');
// A body that is still an earlier bundled version (it opens with the quick-answer box) may be refreshed.
const replaceable = (html) => words(html) < MIN_WORDS || /^<blockquote class="quick-answer">/.test(String(html || '').trim());
const words = (html) => String(html || '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

export async function upgradeLongArticles(conn, updatePage, log = () => {}) {
  let files;
  try {
    files = (await fs.readdir(DIR())).filter((f) => /^[a-z0-9-]+\.html$/.test(f)).sort();
  } catch {
    return 0;
  }
  let updated = 0;
  for (const file of files) {
    const slug = file.replace(/\.html$/, '');
    const html = (await fs.readFile(path.join(DIR(), file), 'utf8')).trim();
    const page = await queryOne('SELECT id, og_media_id, published_revision_id, draft_json FROM pages WHERE slug = ?', [slug], conn);
    if (!page) continue;

    // Older articles show their picture through an image-and-text block. Keep that picture as the
    // article's cover before the block is replaced, so the blog card keeps its image.
    if (!page.og_media_id) {
      const source = page.published_revision_id
        ? (await queryOne('SELECT content_json FROM content_revisions WHERE id = ?', [page.published_revision_id], conn))?.content_json
        : page.draft_json;
      const block = JSON.parse(source || '{"sections":[]}').sections?.find((s) => s.type === 'image_text' && s.data?.image?.mediaId);
      if (block) await query('UPDATE pages SET og_media_id = ? WHERE id = ?', [block.data.image.mediaId, page.id], conn);
    }

    const changed = await updatePage(
      conn,
      slug,
      (sections) => {
        const body = sections.find((s) => s.type === 'rich_text');
        if (body) {
          if (!replaceable(body.data?.html)) return sections;
          body.data = { ...body.data, html };
          return sections;
        }
        const cover = sections.find((s) => s.type === 'image_text');
        if (!cover || !replaceable(cover.data?.html)) return sections;
        return sections.map((s) => (s === cover ? { id: s.id, type: 'rich_text', visible: s.visible !== false, data: { heading: '', html } } : s));
      },
      'Long-form article (6–7 minute read)',
    );
    if (changed) {
      updated += 1;
      log(`  long-form article: ${slug}`);
    }
  }
  return updated;
}
