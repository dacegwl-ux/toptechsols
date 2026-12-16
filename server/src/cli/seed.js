// Idempotent seed: inserts the approved starting content only where nothing exists yet.
// It never overwrites or deletes existing rows, so it is safe to run again after an upgrade.
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { config } from '../config.js';
import { closePool, query, queryOne, withTransaction } from '../db.js';
import { sanitizeContent, sanitizeRichText } from '../lib/sanitize.js';
import { createAsset } from '../services/media.js';
import { SETTINGS } from '../services/settings.js';

export async function seed({ log = console.log } = {}) {
  const seeds = await import(pathToFileURL(path.join(config.paths.seeds, 'content.js')).href);

  // Settings: defaults (plus approved seed values) for groups that have never been saved.
  for (const key of Object.keys(SETTINGS)) {
    if (await queryOne('SELECT setting_key FROM settings WHERE setting_key = ?', [key])) continue;
    const value = SETTINGS[key].schema.parse({ ...SETTINGS[key].defaults, ...(seeds.seedSettings[key] ?? {}) });
    await query('INSERT INTO settings (setting_key, value_json) VALUES (?, ?)', [key, JSON.stringify(value)]);
    log(`settings: ${key}`);
  }

  // Media: supplied conceptual illustrations (the AI-generated sample portrait is deliberately NOT imported).
  const media = {};
  for (const item of seeds.seedMedia) {
    const existing = await queryOne('SELECT id FROM media_assets WHERE title = ? ORDER BY id LIMIT 1', [item.title]);
    if (existing) {
      media[item.key] = Number(existing.id);
      continue;
    }
    const buffer = await fs.readFile(path.join(config.paths.seeds, 'assets', item.file));
    media[item.key] = await createAsset(buffer, { originalName: item.file, title: item.title, altText: item.alt });
    log(`media: ${item.title}`);
  }

  if (!(await queryOne('SELECT id FROM services LIMIT 1'))) {
    for (const [i, s] of seeds.seedServices.entries()) {
      await query("INSERT INTO services (title, slug, icon, summary, details_html, sort_order, status) VALUES (?,?,?,?,?,?, 'published')", [
        s.title,
        s.slug,
        s.icon,
        s.summary,
        sanitizeRichText(s.detailsHtml),
        (i + 1) * 10,
      ]);
    }
    log('services');
  }

  if (!(await queryOne('SELECT id FROM faqs LIMIT 1'))) {
    for (const [i, f] of seeds.seedFaqs.entries()) {
      await query("INSERT INTO faqs (question, answer_html, icon, sort_order, status) VALUES (?,?,?,?, 'published')", [
        f.question,
        sanitizeRichText(f.answerHtml),
        f.icon,
        (i + 1) * 10,
      ]);
    }
    log('faqs');
  }

  if (!(await queryOne('SELECT id FROM tools LIMIT 1'))) {
    for (const [i, t] of seeds.seedTools.entries()) {
      await query("INSERT INTO tools (label, logo_key, sort_order, status) VALUES (?,?,?, 'published')", [t.label, t.logoKey, (i + 1) * 10]);
    }
    log('tools');
  }

  if (!(await queryOne('SELECT id FROM projects LIMIT 1'))) {
    for (const [i, p] of seeds.seedProjects.entries()) {
      // Published as cards (approved names); detail pages stay noindex until real case-study content exists.
      await query("INSERT INTO projects (name, slug, category, featured, sort_order, status, noindex) VALUES (?,?,?,1,?, 'published', 1)", [
        p.name,
        p.slug,
        p.category,
        (i + 1) * 10,
      ]);
    }
    log('projects');
  }

  if (!(await queryOne('SELECT id FROM team_members LIMIT 1'))) {
    for (const [i, m] of seeds.TEAM_MEMBERS.entries()) {
      await query("INSERT INTO team_members (name, role, sort_order, status) VALUES (?,?,?, 'published')", [m.name, m.role, (i + 1) * 10]);
    }
    log('team members');
  }

  if (!(await queryOne('SELECT id FROM navigation_items LIMIT 1'))) {
    for (const [i, [location, label, url]] of seeds.seedNavigation.entries()) {
      await query('INSERT INTO navigation_items (location, label, url, sort_order) VALUES (?,?,?,?)', [location, label, url, (i + 1) * 10]);
    }
    log('navigation');
  }

  if (!(await queryOne('SELECT id FROM social_links LIMIT 1'))) {
    for (const [i, s] of seeds.seedSocial.entries()) {
      await query("INSERT INTO social_links (platform, label, url, verified, visible, sort_order) VALUES (?,?,'',0,1,?)", [s.platform, s.label, (i + 1) * 10]);
    }
    log('social links (empty, unverified)');
  }

  for (const page of seeds.seedPages(media)) {
    if (await queryOne('SELECT id FROM pages WHERE slug = ?', [page.slug])) continue;
    const { content, errors } = sanitizeContent({ sections: page.sections.map((s) => ({ visible: true, ...s })) });
    if (errors.length) throw new Error(`Seed page "${page.slug}" is invalid: ${errors.join(' ')}`);
    const json = JSON.stringify(content);
    await withTransaction(async (conn) => {
      const result = await query(
        'INSERT INTO pages (slug, title, category, is_system, meta_title, meta_description, noindex, draft_json, draft_dirty, draft_updated_at) VALUES (?,?,?,?,?,?,?,?,?,UTC_TIMESTAMP())',
        [
          page.slug,
          page.title,
          page.category ?? '',
          page.system === false ? 0 : 1,
          page.metaTitle ?? '',
          page.metaDescription ?? '',
          page.noindex ? 1 : 0,
          json,
          page.publish ? 0 : 1,
        ],
        conn,
      );
      if (page.publish) {
        const rev = await query(
          "INSERT INTO content_revisions (page_id, kind, title, note, content_json) VALUES (?, 'seed', ?, 'Initial content', ?)",
          [result.insertId, page.title, json],
          conn,
        );
        await query('UPDATE pages SET published_revision_id = ?, published_at = UTC_TIMESTAMP() WHERE id = ?', [rev.insertId, result.insertId], conn);
      }
    });
    log(`page: /${page.slug === 'home' ? '' : page.slug} (${page.publish ? 'published' : 'unpublished draft'})`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed()
    .then(() => console.log('Seed complete.'))
    .catch((err) => {
      console.error(`Seed failed: ${err.message}`);
      process.exitCode = 1;
    })
    .finally(() => closePool());
}
