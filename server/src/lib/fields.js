import { z } from 'zod';
import { safeUrl, sanitizeRichText } from './sanitize.js';
import { isSlug, slugify } from '../../../shared/routes.js';
import { ICON_NAMES, RESERVED_SLUGS } from '../../../shared/constants.js';

// Reusable Zod field builders for admin input.
const CONTROL_ALL = /[\u0000-\u001F\u007F]/g;
const CONTROL_KEEP_NEWLINES = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export const line = (max, { required = false, label = 'This field' } = {}) => {
  const base = z
    .string()
    .max(max * 4)
    .transform((v) => v.replace(CONTROL_ALL, ' ').replace(/\s+/g, ' ').trim());
  const sized = base.pipe(z.string().max(max, `${label} must be ${max} characters or fewer.`));
  return required ? sized.pipe(z.string().min(1, `${label} is required.`)) : sized;
};

export const multiline = (max, { required = false, label = 'This field' } = {}) => {
  const base = z.string().transform((v) => v.replace(CONTROL_KEEP_NEWLINES, '').trim());
  const sized = base.pipe(z.string().max(max, `${label} must be ${max} characters or fewer.`));
  return required ? sized.pipe(z.string().min(1, `${label} is required.`)) : sized;
};

export const richText = () =>
  z
    .string()
    .max(100_000)
    .transform((v) => sanitizeRichText(v));

export const slugField = ({ reserved = [] } = {}) =>
  z
    .string()
    .max(190)
    .transform((v) => slugify(v))
    .refine((v) => isSlug(v), 'Use lowercase letters, numbers and hyphens (for example: my-page).')
    .refine((v) => !reserved.includes(v), 'That address is reserved. Choose a different one.');

export const pageSlugField = () => slugField({ reserved: RESERVED_SLUGS });

// Optional link: empty, same-site path, anchor, http(s), mailto or tel.
export const linkField = ({ required = false } = {}) =>
  z
    .string()
    .max(1024)
    .transform((v) => v.trim())
    .superRefine((v, ctx) => {
      if (!v) {
        if (required) ctx.addIssue({ code: 'custom', message: 'A link is required.' });
        return;
      }
      if (!safeUrl(v)) ctx.addIssue({ code: 'custom', message: 'Enter a path such as /about, an anchor such as /#faq, or a full https:// URL.' });
    })
    .transform((v) => safeUrl(v));

// External link that must be https/http (used for live project URLs and social profiles).
export const externalUrlField = () =>
  z
    .string()
    .max(1024)
    .transform((v) => v.trim())
    .refine((v) => v === '' || /^https?:\/\//i.test(safeUrl(v)), 'Enter a full URL starting with https://')
    .transform((v) => (v ? safeUrl(v) : ''));

export const iconField = () => z.enum(ICON_NAMES);
export const statusField = () => z.enum(['draft', 'published']);
export const mediaIdField = () => z.number().int().positive().nullable();
export const sortField = () => z.number().int().min(-100000).max(100000);
