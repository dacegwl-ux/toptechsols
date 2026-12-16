import { z } from 'zod';
import { DEFAULT_QUOTE_OPTIONS } from './constants.js';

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

export function makeQuoteSchema(options = DEFAULT_QUOTE_OPTIONS) {
  const projectTypes = options.projectTypes?.length ? options.projectTypes : DEFAULT_QUOTE_OPTIONS.projectTypes;
  const budgetRanges = options.budgetRanges ?? [];
  const timelines = options.timelines ?? [];
  return z.object({
    fullName: clean(150).pipe(z.string().min(2, 'Enter your full name (at least 2 characters).')),
    email: clean(255).pipe(z.string().min(1, 'Enter your email address.').email('Enter a valid email address.')),
    phone: z
      .union([z.literal(''), clean(30)])
      .optional()
      .transform((v) => (v ? v : null))
      .refine((v) => v === null || /^[+()\d][\d\s().-]{5,28}$/.test(v), 'Enter a valid phone number or leave it blank.'),
    projectType: clean(100).pipe(
      z
        .string()
        .min(1, 'Choose a project type.')
        .refine((v) => projectTypes.includes(v), 'Choose a valid project type.'),
    ),
    budgetRange: optionalChoice(budgetRanges, 'budget range'),
    expectedLaunch: optionalChoice(timelines, 'timeframe'),
    projectDetails: clean(5000).pipe(z.string().min(20, 'Tell me a little more about your project (at least 20 characters).')),
  });
}

export function flattenZodErrors(error) {
  const out = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_';
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
