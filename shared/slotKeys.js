// File-name keys for card images (see shared/imageSlots.js). Kept tiny: the public site imports it.
// Same rule the workbook used to build the suggested file names:
// lower case, "&" → "and", apostrophes dropped, anything else that is not a-z/0-9 → "-".
export function slotSlug(text) {
  return String(text ?? '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’‘`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const cardSlotKey = (prefix, title) => `${prefix}-${slotSlug(title)}`;
