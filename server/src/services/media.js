import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { fileTypeFromBuffer } from 'file-type';
import { config } from '../config.js';
import { query, queryOne, withTransaction, placeholders } from '../db.js';
import { errors } from '../lib/http.js';
import { logger } from '../lib/logger.js';
import { collectMediaIds } from '../../../shared/sections.js';
import { slugify } from '../../../shared/routes.js';

// Accepted source formats, verified from the file's magic bytes (never from the
// client-supplied name or Content-Type). SVG is intentionally not accepted.
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const MASTER_MAX_WIDTH = 2400;
const RESPONSIVE_WIDTHS = [480, 960, 1600];
const THUMB_SIZE = 320;
const MIN_DIMENSION = 16;

export const mediaUrl = (storageKey) => `/media/${storageKey}`;

function absolutePath(storageKey) {
  const root = path.resolve(config.uploads.dir);
  const full = path.resolve(root, storageKey);
  // Defence in depth: keys are generated server-side, but never resolve outside the upload root.
  if (!full.startsWith(root + path.sep)) throw new Error('Invalid storage key');
  return full;
}

async function writeFile(storageKey, buffer) {
  const full = absolutePath(storageKey);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, buffer, { mode: 0o644, flag: 'wx' });
}

async function removeFiles(keys) {
  await Promise.all(
    keys.map((key) =>
      fs.unlink(absolutePath(key)).catch((err) => {
        if (err.code !== 'ENOENT') logger.warn('media_file_remove_failed', { key, code: err.code });
      }),
    ),
  );
}

export function safeBaseName(originalName) {
  const base = path.basename(String(originalName || 'image')).replace(/\.[^.]*$/, '');
  return slugify(base).slice(0, 60) || 'image';
}

// Validates, re-encodes (which drops EXIF/GPS and any embedded payload) and
// produces responsive WebP + AVIF variants and a thumbnail.
async function processImage(buffer, originalName) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw errors.invalid('The file is empty.');
  if (buffer.length > config.uploads.maxBytes) throw errors.invalid(`The file is larger than ${Math.round(config.uploads.maxBytes / 1048576)} MB.`);
  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !ALLOWED_MIME.has(detected.mime)) {
    throw errors.invalid('Only JPEG, PNG, WebP and AVIF images can be uploaded. The file content did not match one of these formats.');
  }

  let meta;
  try {
    meta = await sharp(buffer, { limitInputPixels: config.uploads.maxPixels, failOn: 'error' }).metadata();
  } catch {
    throw errors.invalid('The image could not be read. It may be corrupted or larger than the allowed dimensions.');
  }
  if (!meta.width || !meta.height || meta.width < MIN_DIMENSION || meta.height < MIN_DIMENSION) {
    throw errors.invalid(`The image must be at least ${MIN_DIMENSION}×${MIN_DIMENSION} pixels.`);
  }

  const base = () => sharp(buffer, { limitInputPixels: config.uploads.maxPixels, failOn: 'error' }).rotate();
  const now = new Date();
  const dir = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const stem = `${crypto.randomBytes(8).toString('hex')}-${safeBaseName(originalName)}`;

  try {
    const master = await base().resize({ width: MASTER_MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 84, effort: 4 }).toBuffer({ resolveWithObject: true });
    const masterWidth = master.info.width;
    const files = [{ key: `${dir}/${stem}-${masterWidth}.webp`, buffer: master.data }];
    const variants = [];

    const widths = RESPONSIVE_WIDTHS.filter((w) => w < masterWidth);
    for (const width of widths) {
      const out = await base().resize({ width }).webp({ quality: 80, effort: 4 }).toBuffer({ resolveWithObject: true });
      const key = `${dir}/${stem}-${width}.webp`;
      files.push({ key, buffer: out.data });
      variants.push({ purpose: 'responsive', format: 'webp', width: out.info.width, height: out.info.height, bytes: out.data.length, key });
    }
    const avifWidths = masterWidth <= 1600 ? [...widths, masterWidth] : widths;
    for (const width of avifWidths) {
      const out = await base().resize({ width, withoutEnlargement: true }).avif({ quality: 55, effort: 3 }).toBuffer({ resolveWithObject: true });
      const key = `${dir}/${stem}-${width}.avif`;
      files.push({ key, buffer: out.data });
      variants.push({ purpose: 'responsive', format: 'avif', width: out.info.width, height: out.info.height, bytes: out.data.length, key });
    }
    const thumb = await base()
      .resize({ width: THUMB_SIZE, height: THUMB_SIZE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 76 })
      .toBuffer({ resolveWithObject: true });
    const thumbKey = `${dir}/${stem}-thumb.webp`;
    files.push({ key: thumbKey, buffer: thumb.data });
    variants.push({ purpose: 'thumb', format: 'webp', width: thumb.info.width, height: thumb.info.height, bytes: thumb.data.length, key: thumbKey });

    return {
      files,
      variants,
      master: { key: files[0].key, width: masterWidth, height: master.info.height, bytes: master.data.length },
      sourceMime: detected.mime,
      checksum: crypto.createHash('sha256').update(buffer).digest('hex'),
    };
  } catch (err) {
    if (err.status) throw err;
    throw errors.invalid('The image could not be processed. Try exporting it again as JPEG, PNG or WebP.');
  }
}

async function insertVariants(conn, assetId, variants) {
  for (const v of variants) {
    await query(
      'INSERT INTO media_variants (asset_id, purpose, format, width_px, height_px, bytes_size, storage_key) VALUES (?,?,?,?,?,?,?)',
      [assetId, v.purpose, v.format, v.width, v.height, v.bytes, v.key],
      conn,
    );
  }
}

export async function createAsset(buffer, { originalName = 'image', title = '', altText = '', userId = null } = {}) {
  const processed = await processImage(buffer, originalName);
  const written = [];
  try {
    for (const f of processed.files) {
      await writeFile(f.key, f.buffer);
      written.push(f.key);
    }
    const id = await withTransaction(async (conn) => {
      const result = await query(
        `INSERT INTO media_assets (storage_key, original_filename, title, mime_type, source_mime_type, alt_text, width_px, height_px, bytes_size, checksum_sha256, uploaded_by)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        [
          processed.master.key,
          path.basename(String(originalName)).slice(0, 255),
          String(title || safeBaseName(originalName)).slice(0, 255),
          'image/webp',
          processed.sourceMime,
          String(altText).slice(0, 500),
          processed.master.width,
          processed.master.height,
          processed.master.bytes,
          processed.checksum,
          userId,
        ],
        conn,
      );
      await insertVariants(conn, result.insertId, processed.variants);
      return Number(result.insertId);
    });
    return id;
  } catch (err) {
    await removeFiles(written);
    throw err;
  }
}

// Replaces the file behind an existing asset. Every place that references the asset picks up the new image.
export async function replaceAsset(id, buffer, { originalName = 'image' } = {}) {
  const existing = await queryOne('SELECT id, storage_key FROM media_assets WHERE id = ?', [id]);
  if (!existing) throw errors.notFound('Media item not found.');
  const processed = await processImage(buffer, originalName);
  const oldVariants = await query('SELECT storage_key FROM media_variants WHERE asset_id = ?', [id]);
  const written = [];
  try {
    for (const f of processed.files) {
      await writeFile(f.key, f.buffer);
      written.push(f.key);
    }
    await withTransaction(async (conn) => {
      await query('DELETE FROM media_variants WHERE asset_id = ?', [id], conn);
      await query(
        `UPDATE media_assets SET storage_key = ?, original_filename = ?, source_mime_type = ?, width_px = ?, height_px = ?, bytes_size = ?, checksum_sha256 = ?, version = version + 1
          WHERE id = ?`,
        [
          processed.master.key,
          path.basename(String(originalName)).slice(0, 255),
          processed.sourceMime,
          processed.master.width,
          processed.master.height,
          processed.master.bytes,
          processed.checksum,
          id,
        ],
        conn,
      );
      await insertVariants(conn, id, processed.variants);
    });
  } catch (err) {
    await removeFiles(written);
    throw err;
  }
  await removeFiles([existing.storage_key, ...oldVariants.map((v) => v.storage_key)]);
}

function toPublic(asset, variants) {
  const responsive = variants.filter((v) => v.purpose === 'responsive');
  const srcset = (format, includeMaster) => {
    const list = responsive.filter((v) => v.format === format).map((v) => ({ url: mediaUrl(v.storage_key), w: v.width_px }));
    if (includeMaster) list.push({ url: mediaUrl(asset.storage_key), w: asset.width_px });
    return list
      .sort((a, b) => a.w - b.w)
      .map((s) => `${s.url} ${s.w}w`)
      .join(', ');
  };
  const thumb = variants.find((v) => v.purpose === 'thumb');
  const sources = [];
  const avif = srcset('avif', false);
  if (avif) sources.push({ type: 'image/avif', srcset: avif });
  sources.push({ type: 'image/webp', srcset: srcset('webp', true) });
  return {
    id: Number(asset.id),
    url: mediaUrl(asset.storage_key),
    width: asset.width_px,
    height: asset.height_px,
    alt: asset.alt_text,
    sources,
    thumbUrl: thumb ? mediaUrl(thumb.storage_key) : mediaUrl(asset.storage_key),
  };
}

// Resolves ids to public media objects. Soft-deleted assets still resolve so
// published pages never break; they are only hidden from the library.
export async function getMediaMap(ids, conn = null) {
  const list = [...new Set([...ids].map(Number).filter((n) => Number.isInteger(n) && n > 0))];
  const map = new Map();
  if (!list.length) return map;
  const assets = await query(`SELECT * FROM media_assets WHERE id IN (${placeholders(list.length)})`, list, conn);
  const variants = await query(`SELECT * FROM media_variants WHERE asset_id IN (${placeholders(list.length)})`, list, conn);
  for (const asset of assets) {
    map.set(
      Number(asset.id),
      toPublic(
        asset,
        variants.filter((v) => Number(v.asset_id) === Number(asset.id)),
      ),
    );
  }
  return map;
}

export function toAdmin(asset, publicMedia) {
  return {
    ...publicMedia,
    title: asset.title,
    originalFilename: asset.original_filename,
    mimeType: asset.mime_type,
    sourceMimeType: asset.source_mime_type,
    bytes: Number(asset.bytes_size),
    version: asset.version,
    createdAt: asset.created_at,
    updatedAt: asset.updated_at,
    deletedAt: asset.deleted_at,
  };
}

// Where is this asset used? Checked before deletion and shown in the library.
export async function findUsage(id) {
  const usage = [];
  const pages = await query(
    `SELECT p.id, p.slug, p.title, p.draft_json, p.og_media_id, r.content_json
       FROM pages p LEFT JOIN content_revisions r ON r.id = p.published_revision_id`,
  );
  for (const page of pages) {
    const inDraft = collectMediaIds(JSON.parse(page.draft_json)).has(id);
    const inPublished = page.content_json ? collectMediaIds(JSON.parse(page.content_json)).has(id) : false;
    if (inPublished) usage.push({ type: 'page', id: Number(page.id), label: `Page “${page.title}” (published)` });
    else if (inDraft) usage.push({ type: 'page', id: Number(page.id), label: `Page “${page.title}” (draft)` });
    if (Number(page.og_media_id) === id) usage.push({ type: 'page', id: Number(page.id), label: `Page “${page.title}” (social image)` });
  }
  const projects = await query(`SELECT DISTINCT p.id, p.name FROM projects p LEFT JOIN project_images i ON i.project_id = p.id WHERE p.cover_media_id = ? OR i.media_id = ?`, [
    id,
    id,
  ]);
  for (const p of projects) usage.push({ type: 'project', id: Number(p.id), label: `Project “${p.name}”` });
  const members = await query('SELECT id, name FROM team_members WHERE photo_media_id = ?', [id]);
  for (const m of members) usage.push({ type: 'team', id: Number(m.id), label: `Team member “${m.name}”` });
  const services = await query('SELECT id, title FROM services WHERE image_media_id = ?', [id]);
  for (const sv of services) usage.push({ type: 'service', id: Number(sv.id), label: `Service “${sv.title}”` });
  const tools = await query('SELECT id, label FROM tools WHERE logo_media_id = ?', [id]);
  for (const t of tools) usage.push({ type: 'tool', id: Number(t.id), label: `Tool “${t.label}”` });
  const settings = await query('SELECT setting_key, value_json FROM settings');
  for (const s of settings) {
    const value = JSON.parse(s.value_json);
    if (s.setting_key === 'card_images') {
      for (const [k, v] of Object.entries(value?.slots ?? {})) if (Number(v) === id) usage.push({ type: 'setting', id: s.setting_key, label: `Card image “${k}”` });
      continue;
    }
    if (Object.entries(value).some(([k, v]) => /MediaId$/.test(k) && Number(v) === id)) {
      usage.push({ type: 'setting', id: s.setting_key, label: `Settings → ${s.setting_key}` });
    }
  }
  return usage;
}

// Unreferenced assets are removed completely; referenced assets are soft-deleted
// (hidden from the library, files kept) so public pages keep working.
export async function deleteAsset(id) {
  const asset = await queryOne('SELECT id, storage_key FROM media_assets WHERE id = ?', [id]);
  if (!asset) throw errors.notFound('Media item not found.');
  const usage = await findUsage(id);
  if (usage.length) {
    await query('UPDATE media_assets SET deleted_at = COALESCE(deleted_at, UTC_TIMESTAMP()) WHERE id = ?', [id]);
    return { removed: false, softDeleted: true, usage };
  }
  const variants = await query('SELECT storage_key FROM media_variants WHERE asset_id = ?', [id]);
  await query('DELETE FROM media_assets WHERE id = ?', [id]);
  await removeFiles([asset.storage_key, ...variants.map((v) => v.storage_key)]);
  return { removed: true, softDeleted: false, usage: [] };
}

export async function assertMediaExists(ids, conn = null) {
  const list = [...new Set([...ids].filter(Boolean))];
  if (!list.length) return;
  const rows = await query(`SELECT id FROM media_assets WHERE id IN (${placeholders(list.length)})`, list, conn);
  if (rows.length !== list.length) throw errors.invalid('One of the selected images no longer exists. Choose another image and try again.');
}
