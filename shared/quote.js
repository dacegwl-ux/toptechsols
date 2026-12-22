import { z } from 'zod';
import { DEFAULT_QUOTE_OPTIONS, QUICK_SERVICES } from './constants.js';

// One Zod schema for the quote form, used in the browser (instant feedback)
// and on the server (the authoritative check). Options are admin-configurable,
// so the schema is built from the currently published option lists.

const REQUIRED = { error: 'This field is required.' };

const clean = (max) =>
  z
    .string(REQUIRED)
    .transform((v) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim())
    .pipe(z.string().max(max, `Must be ${max} characters or fewer.`));

const optionalChoice = (options, label) =>
  z
    .union([z.literal(''), z.string()])
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || options.includes(v), `Choose a valid ${label}.`);

// Several services can be picked at once. `choices` are the published service titles (plus the
// admin's project types and "Other"); every pick must be one of them. Stored joined with ", ".
export const MAX_SERVICES = 12;
export const servicesField = (choices = []) =>
  z
    .array(z.string(), { error: 'Choose at least one service.' })
    .optional()
    .transform((list) => [...new Set((list ?? []).map((v) => String(v).trim()).filter(Boolean))])
    .refine((list) => list.length <= MAX_SERVICES, `Choose up to ${MAX_SERVICES} services.`)
    .refine((list) => list.every((v) => choices.includes(v)), 'Choose services from the list.');

export function serviceChoicesOf(options = {}, fallback = []) {
  return [...new Set([...QUICK_SERVICES.map((q) => q.title), ...(options.serviceChoices ?? []), ...fallback, 'Other'])];
}

export function makeQuoteSchema(options = DEFAULT_QUOTE_OPTIONS) {
  const projectTypes = options.projectTypes?.length ? options.projectTypes : DEFAULT_QUOTE_OPTIONS.projectTypes;
  const budgetRanges = options.budgetRanges ?? [];
  const timelines = options.timelines ?? [];
  return z.object({
    fullName: clean(150).pipe(z.string().min(2, 'Enter your name (at least 2 characters).')),
    // Email or phone / WhatsApp: at least one, so we can reply.
    email: z
      .union([z.literal(''), clean(255)])
      .optional()
      .transform((v) => v ?? '')
      .refine((v) => v === '' || z.string().email().safeParse(v).success, 'Enter a valid email address.'),
    phone: z
      .union([z.literal(''), clean(30)])
      .optional()
      .transform((v) => (v ? v : null))
      .refine((v) => v === null || /^[+()\d][\d\s().-]{5,28}$/.test(v), 'Enter a valid phone or WhatsApp number.'),
    services: servicesField(serviceChoicesOf(options, projectTypes)),
    projectType: z
      .union([z.literal(''), clean(100)])
      .optional()
      .transform((v) => (v ? v : ''))
      .refine((v) => v === '' || projectTypes.includes(v), 'Choose a valid project type.'),
    budgetRange: optionalChoice(budgetRanges, 'budget range'),
    expectedLaunch: optionalChoice(timelines, 'timeframe'),
    projectDetails: z.union([z.literal(''), clean(5000)]).optional().transform((v) => v ?? ''),
  })
    .refine((d) => d.email || d.phone, { path: ['email'], message: 'Enter your email or your phone / WhatsApp number.' })
    .transform((d) => ({ ...d, projectType: d.services.length ? d.services.join(', ') : d.projectType || 'General enquiry' }));
}

export function flattenZodErrors(error) {
  const out = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
