// Bulk image placement. Each catalog slot (see shared/imageSlotCatalog.js) knows where its card
// appears; placing an image creates one media asset and points every one of those places at it:
//   - services / portfolio projects / article social image → their own image column;
//   - cards inside page sections → the section's image, in the draft AND the live page
//     (a new published revision is recorded, so the change is visible and can be rolled back);
//   - cards and 3D icons that are built into the site design → the "card_images" setting.
// If the card's previous image was also used elsewhere only for this card (for example the
// Fintech image on the Fintech page), those references move to the new image too.
import { query, queryOne, withTransaction } from '../db.js';
import { cache } from '../lib/cache.js';
import { errors } from '../lib/http.js';
import { audit } from '../lib/audit.js';
import { createAsset, getMediaMap } from './media.js';
import { IMAGE_SLOT_CATALOG, GROUP_PREFIX, ICON_SLOT, cardSlotKey, slotSlug } from '../../../shared/imageSlots.js';

const SETTING_KEY = 'card_images';
const SETTING_GROUPS = new Set(['Packages', 'Free offers', 'Homepage tiles', 'About', 'Service help card']);
const parseJson = (v) => (typeof v === 'string' ? JSON.parse(v) : v);
const isImage = (v) => v && typeof v === 'object' && !Array.isArray(v) && 'mediaId' in v;
const BY_KEY = new Map(IMAGE_SLOT_CATALOG.map((s) => [s.key, s]));

export async function getCardImages(conn = null) {
  const row = await queryOne('SELECT value_json FROM settings WHERE setting_key = ?', [SETTING_KEY], conn);
  const slots = row ? parseJson(row.value_json)?.slots : null;
  return slots && typeof slots === 'object' ? slots : {};
}

// Public site data: { key: media } for every slot stored in the card_images setting.
export async function publicCardImages() {
  const slots = await getCardImages();
  const map = await getMediaMap(Object.values(slots));
  const out = {};
  for (const [key, id] of Object.entries(slots)) {
    const media = map.get(Number(id));
    if (media) out[key] = media;
  }
  return out;
}

const storedInSetting = (slot) => SETTING_GROUPS.has(slot.group) || ICON_SLOT.test(slot.key);

// Calls fn(imageObject, label) for each section image that belongs to this slot.
function eachDirectImage(slot, page, content, fn) {
  const sections = content?.sections ?? [];
  const prefix = GROUP_PREFIX[slot.group];
  const items = (sec, list = 'items') => (Array.isArray(sec.data?.[list]) ? sec.data[list] : []);
  for (const sec of sections) {
    const where = `${page.title || page.slug} → ${sec.data?.heading || sec.type}`;
    if (slot.group === 'Industries' && ['industries', 'home'].includes(page.slug) && sec.type === 'link_grid') {
      for (const it of items(sec)) if (isImage(it.image) && cardSlotKey(prefix, it.title) === slot.key) fn(it.image, `${where} → ${it.title}`);
    } else if ((slot.group === 'Custom solutions' && page.slug === 'custom-solutions') || (slot.group === 'Challenges' && page.slug === 'challenges')) {
      for (const it of items(sec)) if (isImage(it.image) && cardSlotKey(prefix, it.title) === slot.key) fn(it.image, `${where} → ${it.title}`);
    } else if (slot.group === 'Process' && sec.type === 'process') {
      for (const st of items(sec, 'steps')) if (isImage(st.image) && cardSlotKey(prefix, st.title) === slot.key) fn(st.image, `${where} → ${st.title}`);
    } else if (slot.key === 'banner-cta' && sec.type === 'cta_banner' && isImage(sec.data?.image)) {
      fn(sec.data.image, where);
    } else if (slot.key === 'about-team' && sec.type === 'about' && isImage(sec.data?.image)) {
      fn(sec.data.image, where);
    } else if (slot.group === 'Articles' && page.slug === (slot.slug || slotSlug(slot.card)) && sec.type === 'image_text' && isImage(sec.data?.image)) {
      fn(sec.data.image, where);
    }
  }
}

function walkImages(value, fn) {
  if (Array.isArray(value)) value.forEach((v) => walkImages(v, fn));
  else if (value && typeof value === 'object') {
    if (isImage(value)) fn(value);
    else for (const v of Object.values(value)) walkImages(v, fn);
  }
}

async function loadState(conn = null, lock = false) {
  const tail = lock ? ' FOR UPDATE' : '';
  const [services, projects, pages, cardImages] = await Promise.all([
    query(`SELECT id, title, image_media_id FROM services ORDER BY id${tail}`, [], conn),
    query(`SELECT id, slug, name, cover_media_id FROM projects ORDER BY id${tail}`, [], conn),
    query(
      `SELECT p.id, p.slug, p.title, p.og_media_id, p.draft_json, p.published_revision_id, r.title AS rev_title, r.content_json
         FROM pages p LEFT JOIN content_revisions r ON r.id = p.published_revision_id ORDER BY p.id${tail}`,
      [],
      conn,
    ),
    getCardImages(conn),
  ]);
  for (const p of pages) {
    p.draft = parseJson(p.draft_json);
    p.live = p.content_json ? parseJson(p.content_json) : null;
  }
  return { services, projects, pages, cardImages };
}

const projectMatches = (slot, p) => {
  const want = slot.key.replace(/^portfolio-/, '');
  return slotSlug(p.slug).startsWith(want) || slotSlug(p.name).startsWith(want);
};

// Where a slot lives right now: its current image ids and a readable list of places.
function locate(slot, state) {
  const ids = new Set();
  const places = [];
  const add = (id, label) => {
    if (Number(id) > 0) ids.add(Number(id));
    places.push(label);
  };
  if (storedInSetting(slot)) {
    add(state.cardImages[slot.key], ICON_SLOT.test(slot.key) ? `Site icon: ${slot.card}` : `${slot.group} card: ${slot.card}`);
    return { ids, places };
  }
  if (slot.group === 'Services') {
    for (const s of state.services) if (cardSlotKey('services', s.title) === slot.key) add(s.image_media_id, `Service “${s.title}”`);
  }
  if (slot.group === 'Portfolio') {
    for (const p of state.projects) if (projectMatches(slot, p)) add(p.cover_media_id, `Portfolio project “${p.name}”`);
  }
  for (const page of state.pages) {
    if (slot.group === 'Articles' && page.slug === (slot.slug || slotSlug(slot.card))) add(page.og_media_id, `Article “${page.title}” (card image)`);
    const seen = new Set();
    for (const content of [page.draft, page.live]) {
      eachDirectImage(slot, page, content, (img, label) => {
        if (Number(img.mediaId) > 0) ids.add(Number(img.mediaId));
        if (!seen.has(label)) {
          seen.add(label);
          places.push(label);
        }
      });
    }
  }
  return { ids, places };
}

// Admin catalog: every slot, where it goes, and its current image.
export async function slotCatalog() {
  const state = await loadState();
  const located = IMAGE_SLOT_CATALOG.map((slot) => ({ slot, ...locate(slot, state) }));
  const map = await getMediaMap(located.flatMap((l) => [...l.ids]));
  return located.map(({ slot, ids, places }) => {
    const current = [...ids].map((id) => map.get(id)).find(Boolean) ?? null;
    return {
      ...slot,
      places,
      placed: places.length > 0,
      current: current ? { id: current.id, url: current.thumbUrl || current.url } : null,
    };
  });
}

// Upload one image and put it in every place its slot appears.
export async function placeSlotImage(req, key, file) {
  const slot = BY_KEY.get(key);
  if (!slot) throw errors.invalid('This file name does not match any image in the list.');
  const newId = await createAsset(file.buffer, {
    originalName: file.originalname,
    title: slot.card.slice(0, 200),
    altText: ICON_SLOT.test(slot.key) ? '' : slot.card,
    userId: req.user.id,
  });

  const result = await withTransaction(async (conn) => {
    const state = await loadState(conn, true);
    const mine = locate(slot, state);
    // An old image may only follow this card if no other slot uses it.
    const others = new Set();
    for (const other of IMAGE_SLOT_CATALOG) if (other.key !== slot.key) for (const id of locate(other, state).ids) others.add(id);
    const follow = new Set([...mine.ids].filter((id) => !others.has(id)));
    const changed = [];

    if (storedInSetting(slot)) {
      const slots = { ...state.cardImages, [slot.key]: newId };
      await query(
        'INSERT INTO settings (setting_key, value_json, updated_by) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE value_json = VALUES(value_json), updated_by = VALUES(updated_by)',
        [SETTING_KEY, JSON.stringify({ slots }), req.user.id],
        conn,
      );
      changed.push(...mine.places);
      return { changed, follow: [] };
    }

    const followed = (id) => follow.has(Number(id));
    for (const s of state.services) {
      if ((slot.group === 'Services' && cardSlotKey('services', s.title) === slot.key) || followed(s.image_media_id)) {
        await query('UPDATE services SET image_media_id = ? WHERE id = ?', [newId, s.id], conn);
        changed.push(`Service “${s.title}”`);
      }
    }
    for (const p of state.projects) {
      if ((slot.group === 'Portfolio' && projectMatches(slot, p)) || followed(p.cover_media_id)) {
        await query('UPDATE projects SET cover_media_id = ? WHERE id = ?', [newId, p.id], conn);
        changed.push(`Portfolio project “${p.name}”`);
      }
    }
    if (follow.size) {
      const ids = [...follow];
      await query(`UPDATE team_members SET photo_media_id = ? WHERE photo_media_id IN (${ids.map(() => '?').join(',')})`, [newId, ...ids], conn);
    }
    for (const page of state.pages) {
      if ((slot.group === 'Articles' && page.slug === (slot.slug || slotSlug(slot.card))) || followed(page.og_media_id)) {
        await query('UPDATE pages SET og_media_id = ? WHERE id = ?', [newId, page.id], conn);
        changed.push(`Page “${page.title}” (card / social image)`);
      }
      const update = (content) => {
        if (!content) return false;
        let touched = false;
        const set = (img) => {
          if (img.mediaId !== newId) {
            img.mediaId = newId;
            touched = true;
          }
        };
        eachDirectImage(slot, page, content, set);
        walkImages(content, (img) => followed(img.mediaId) && set(img));
        return touched;
      };
      const draftChanged = update(page.draft);
      const liveChanged = update(page.live);
      if (draftChanged) await query('UPDATE pages SET draft_json = ? WHERE id = ?', [JSON.stringify(page.draft), page.id], conn);
      if (liveChanged) {
        const rev = await query(
          "INSERT INTO content_revisions (page_id, kind, title, note, content_json, created_by) VALUES (?, 'publish', ?, ?, ?, ?)",
          [page.id, page.rev_title || page.title, `Bulk image upload: ${slot.file}`.slice(0, 255), JSON.stringify(page.live), req.user.id],
          conn,
        );
        await query('UPDATE pages SET published_revision_id = ? WHERE id = ?', [rev.insertId, page.id], conn);
      }
      if (draftChanged || liveChanged) changed.push(`Page “${page.title}”${liveChanged ? '' : ' (draft)'}`);
    }
    return { changed, follow: [...follow] };
  });

  await audit(req, 'media.bulk_place', 'media', newId, { slot: slot.key, file: String(file.originalname).slice(0, 120), places: result.changed.slice(0, 40) });
  cache.invalidate();
  const media = (await getMediaMap([newId])).get(newId);
  return { key: slot.key, mediaId: newId, url: media?.thumbUrl || media?.url || '', places: [...new Set(result.changed)], replaced: result.follow };
}

export const CARD_IMAGES_SETTING = SETTING_KEY;
