import { z } from 'zod';
import { servicesField, serviceChoicesOf } from './quote.js';

// Free website audit and free consultation forms. Shared by the browser (instant feedback)
// and the server (the authoritative check), like the quote form.

export const LEAD_TYPES = ['quote', 'audit', 'consultation'];
export const LEAD_TYPE_LABELS = { quote: 'Quote request', audit: 'Free website audit', consultation: 'Free consultation' };

export const DEFAULT_LEAD_OPTIONS = {
  auditGoals: [
    'Get more visitors from Google',
    'Get more enquiries or sales',
    'Make my website faster',
    'Fix mobile problems',
    'Plan a redesign',
    'Not sure — tell me what to fix',
  ],
  consultationTopics: [
    'Website or web application',
    'Website package (static / dynamic)',
    'SEO and Google ranking',
    'Facebook & Instagram ads',
    'Reels and social media content',
    'AI & automation',
    'Something else',
  ],
  timeWindows: ['Morning (9:00–12:00)', 'Afternoon (12:00–17:00)', 'Evening (17:00–20:00)', 'Any time'],
  auditTurnaroundDays: 3,
  consultationBookingUrl: '',
  auditSuccessMessage: '',
  consultationSuccessMessage: '',
};

const REQUIRED = { error: 'This field is required.' };
const clean = (max) =>
  z
    .string(REQUIRED)
    .transform((v) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim())
    .pipe(z.string().max(max, `Must be ${max} characters or fewer.`));
const optional = (max) =>
  z
    .union([z.literal(''), clean(max)])
    .optional()
    .transform((v) => (v ? v : null));
const name = () => clean(150).pipe(z.string().min(2, 'Enter your full name (at least 2 characters).'));
const email = () => clean(255).pipe(z.string().min(1, 'Enter your email address.').email('Enter a valid email address.'));
const phone = () => optional(30).refine((v) => v === null || /^[+()\d][\d\s().-]{5,28}$/.test(v), 'Enter a valid phone / WhatsApp number or leave it blank.');
const choice = (options, message) =>
  clean(120).pipe(
    z
      .string()
      .min(1, message)
      .refine((v) => options.includes(v), message),
  );

// Accepts "example.com" or a full URL; always returns a normalised http(s) URL.
export function normaliseWebsiteUrl(value) {
  let s = String(value ?? '').trim();
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.') || u.username || u.password) return '';
    u.hash = '';
    return u.toString();
  } catch {
    return '';
  }
}

export const websiteUrlField = () => clean(1024).transform(normaliseWebsiteUrl).pipe(z.string().min(1, 'Enter your website address, for example example.com.'));

export function makeAuditSchema(options = DEFAULT_LEAD_OPTIONS) {
  return z.object({
    fullName: name(),
    email: email(),
    phone: phone(),
    websiteUrl: websiteUrlField(),
    goal: choice(options.auditGoals?.length ? options.auditGoals : DEFAULT_LEAD_OPTIONS.auditGoals, 'Choose your main goal.'),
    notes: optional(2000),
  });
}

export function makeConsultationSchema(options = DEFAULT_LEAD_OPTIONS) {
  const topics = options.consultationTopics?.length ? options.consultationTopics : DEFAULT_LEAD_OPTIONS.consultationTopics;
  const today = new Date(Date.now() - 36 * 3600 * 1000).toISOString().slice(0, 10); // tolerate time zones
  return z.object({
    fullName: name(),
    email: email(),
    phone: phone(),
    services: servicesField(serviceChoicesOf(options, topics)),
    topic: z
      .union([z.literal(''), z.string()])
      .optional()
      .transform((v) => (v ? v.trim() : ''))
      .refine((v) => v === '' || topics.includes(v), 'Choose what you would like to discuss.'),
    preferredDate: optional(10).refine((v) => v === null || (/^\d{4}-\d{2}-\d{2}$/.test(v) && v >= today), 'Choose today or a later date.'),
    timeWindow: choice(options.timeWindows?.length ? options.timeWindows : DEFAULT_LEAD_OPTIONS.timeWindows, 'Choose a preferred time.'),
    timeZone: optional(64).refine((v) => v === null || /^[A-Za-z_]+(?:\/[A-Za-z0-9_+-]+){0,2}$|^UTC$/.test(v), 'Enter a valid time zone.'),
    message: clean(3000).pipe(z.string().min(10, 'Tell us briefly what you would like to discuss (at least 10 characters).')),
  })
    .refine((d) => d.services.length || d.topic, { path: ['services'], message: 'Choose at least one service to discuss.' })
    .transform((d) => ({ ...d, topic: d.services.length ? d.services.join(', ') : d.topic }));
}
