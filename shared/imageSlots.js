// Image slots: every card image or icon the site shows, keyed by the file name listed in the
// image workbook (for example "services-digital-marketing.webp" → key "services-digital-marketing").
// The admin "Bulk image upload" page matches uploaded file names to these keys, and the server
// places each image everywhere that card appears.
import { IMAGE_SLOT_CATALOG } from './imageSlotCatalog.js';

export { IMAGE_SLOT_CATALOG };

import { slotSlug, cardSlotKey } from './slotKeys.js';

export { slotSlug, cardSlotKey };

// Loose comparison form: tolerant of accents, spacing, underscores, case and copy suffixes.
function loose(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');
}

// Strip the extension, a leading "12-" / "12_" / "12. " number, and copy suffixes such as
// " (1)", " copy", "-final" that downloads and editors tend to add.
export function fileBaseName(fileName) {
  let base = String(fileName ?? '').split(/[\\/]/).pop();
  base = base.replace(/\.[a-z0-9]{2,5}$/i, '');
  base = base.replace(/^\s*\d{1,3}\s*[-_.)\s]\s*/, '');
  base = base.replace(/(\s*\(\d+\)|[\s_-]+(copy|final|v\d+))+\s*$/i, '');
  return base.trim();
}

export const GROUP_PREFIX = { Services: 'services', Industries: 'industries', 'Custom solutions': 'custom-solutions', Challenges: 'challenges', Packages: 'packages', 'Free offers': 'free-offers', 'Homepage tiles': 'homepage-tiles', About: 'about', Process: 'process', Articles: 'articles' };

const looseIndex = new Map();
for (const slot of IMAGE_SLOT_CATALOG) {
  looseIndex.set(loose(slot.key), slot);
  // The workbook turned "é" into "-"; also accept the accent-folded spelling ("cafes").
  const prefix = GROUP_PREFIX[slot.group];
  if (prefix) looseIndex.set(loose(`${prefix}-${slot.card}`), slot);
}

export function matchSlot(fileName) {
  return looseIndex.get(loose(fileBaseName(fileName))) ?? null;
}

export const ICON_SLOT = /-fluent$/;
