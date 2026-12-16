import { z } from 'zod';
import { query } from '../db.js';
import { config } from '../config.js';
import { cache } from '../lib/cache.js';
import { safeUrl } from '../lib/sanitize.js';
import { DEFAULT_THEME, validateTheme } from '../../../shared/contrast.js';
import { DEFAULT_QUOTE_OPTIONS } from '../../../shared/constants.js';
import { DEFAULT_LEAD_OPTIONS } from '../../../shared/leads.js';

const line = (max) =>
  z
    .string()
    .max(max)
    .transform((v) => v.replace(/[\u0000-\u001F\u007F]/g, ' ').trim());
const mediaId = z.number().int().positive().nullable();
const url = z
  .string()
  .max(1024)
  .transform((v) => safeUrl(v));
const optionList = z
  .array(line(100).pipe(z.string().min(1)))
  .max(20)
  .transform((arr) => [...new Set(arr)]);

// Every settings group has defaults and a strict schema. Unknown keys are stripped.
export const SETTINGS = {
  brand: {
    defaults: {
      name: 'Sikandar Iqbal',
      tagline: 'Web Developer & Designer',
      description: '',
      logoMediaId: null,
      footerLogoMediaId: null,
      faviconMediaId: null,
      logoHeight: 44,
      logoHeightMobile: 40,
      footerLogoHeight: 44,
      showName: true,
      showTagline: true,
      taglineGap: 6,
    },
    schema: z.object({
      name: line(80).pipe(z.string().min(1, 'The site name is required.')),
      tagline: line(120),
      description: line(320),
      logoMediaId: mediaId,
      footerLogoMediaId: mediaId.default(null),
      faviconMediaId: mediaId,
      logoHeight: z.number().int().min(24, 'Use at least 24 px.').max(140, 'Use at most 140 px.'),
      logoHeightMobile: z.number().int().min(24, 'Use at least 24 px.').max(90, 'Use at most 90 px.'),
      footerLogoHeight: z.number().int().min(24, 'Use at least 24 px.').max(140, 'Use at most 140 px.'),
      showName: z.boolean(),
      showTagline: z.boolean(),
      taglineGap: z.coerce.number().int().min(0).max(24).default(6),
    }),
  },
  theme: {
    defaults: { ...DEFAULT_THEME },
    schema: z
      .object({
        navy: z.string(),
        blue: z.string(),
        blueStrong: z.string(),
        ice: z.string(),
        red: z.string().default(DEFAULT_THEME.red),
        headingFont: z.string(),
        bodyFont: z.string(),
      })
      .superRefine((theme, ctx) => {
        for (const problem of validateTheme(theme)) ctx.addIssue({ code: 'custom', message: problem, path: ['theme'] });
      }),
  },
  contact: {
    // All empty until verified details are supplied (see CONTENT_TODO.md). Empty values are never shown publicly.
    defaults: { email: '', phone: '', whatsapp: '', location: '' },
    schema: z.object({
      email: z.union([z.literal(''), z.string().email('Enter a valid email address.').max(255)]),
      phone: line(40).refine((v) => v === '' || /^[+()\d][\d\s().-]{5,38}$/.test(v), 'Enter a valid phone number or leave it blank.'),
      whatsapp: line(40).refine((v) => v === '' || /^\+?\d[\d\s-]{6,20}$/.test(v), 'Enter the WhatsApp number in international format, e.g. +92 300 1234567.'),
      location: line(160),
    }),
  },
  seo: {
    defaults: { baseUrl: '', defaultTitle: '', titleTemplate: '%s | Sikandar Iqbal', defaultDescription: '', defaultOgMediaId: null, robotsPolicy: 'index', allowTrainingBots: false, internationalCoverage: true, indexNowEnabled: false },
    schema: z.object({
      baseUrl: z.union([
        z.literal(''),
        z
          .string()
          .url('Enter a full URL such as https://example.com')
          .max(255)
          .refine((v) => /^https?:\/\//i.test(v), 'The URL must start with http:// or https://')
          .transform((v) => v.replace(/\/+$/, '')),
      ]),
      defaultTitle: line(110),
      titleTemplate: line(110).refine((v) => v === '' || v.includes('%s'), 'The template must contain %s where the page title goes.'),
      defaultDescription: line(320),
      defaultOgMediaId: mediaId,
      robotsPolicy: z.enum(['index', 'noindex']),
      allowTrainingBots: z.boolean().optional(),
      internationalCoverage: z.boolean().optional(),
      indexNowEnabled: z.boolean().optional(),
    }),
  },
  layout: {
    defaults: { headerCtaLabel: 'Get a Quote', headerCtaUrl: '/#quote', footerBlurb: '', footerConnectHeading: "Let's Connect", footerNote: '' },
    schema: z.object({
      headerCtaLabel: line(40),
      headerCtaUrl: url,
      footerBlurb: line(300),
      footerConnectHeading: line(60),
      footerNote: line(200),
    }),
  },
  quoteForm: {
    defaults: { ...DEFAULT_QUOTE_OPTIONS, privacyNote: '', successMessage: '' },
    schema: z.object({
      projectTypes: optionList.pipe(z.array(z.string()).min(1, 'Add at least one project type.')),
      budgetRanges: optionList,
      timelines: optionList,
      privacyNote: line(300),
      successMessage: line(300),
    }),
  },
  leads: {
    defaults: DEFAULT_LEAD_OPTIONS,
    schema: z.object({
      auditGoals: optionList.pipe(z.array(z.string()).min(1, 'Add at least one audit goal.')),
      consultationTopics: optionList.pipe(z.array(z.string()).min(1, 'Add at least one consultation topic.')),
      timeWindows: optionList.pipe(z.array(z.string()).min(1, 'Add at least one time window.')),
      auditTurnaroundDays: z.coerce.number().int().min(1).max(30),
      consultationBookingUrl: z
        .string()
        .max(1024)
        .transform((v) => (/^https:\/\//i.test(v.trim()) ? safeUrl(v.trim()) : ''))
        .default(''),
      auditSuccessMessage: line(300).default(''),
      consultationSuccessMessage: line(300).default(''),
    }),
  },
  notifications: {
    defaults: { quoteEmailEnabled: false, recipients: [] },
    schema: z.object({
      quoteEmailEnabled: z.boolean(),
      recipients: z.array(z.string().email('Each recipient must be a valid email address.').max(255)).max(10),
    }),
  },
  integrations: {
    defaults: { analyticsId: '' },
    schema: z.object({
      analyticsId: z.union([z.literal(''), z.string().regex(/^G-[A-Z0-9]{6,14}$/, 'Enter a Google Analytics 4 measurement ID such as G-XXXXXXXXXX.')]),
    }),
  },
  maintenance: {
    defaults: { enabled: false, message: '' },
    schema: z.object({ enabled: z.boolean(), message: line(300) }),
  },
  retention: {
    // 0 = no automatic deletion. The retention period is a business/legal decision (see CONTENT_TODO.md).
    defaults: { quoteRetentionDays: 0, purgeDeletedAfterDays: 30 },
    schema: z.object({
      quoteRetentionDays: z.number().int().min(0).max(3650),
      purgeDeletedAfterDays: z.number().int().min(1).max(365),
    }),
  },
};

export const SETTING_KEYS = Object.keys(SETTINGS);

export async function getAllSettings(conn = null) {
  const load = async () => {
    const rows = await query('SELECT setting_key, value_json FROM settings', [], conn);
    const out = {};
    for (const key of SETTING_KEYS) out[key] = { ...SETTINGS[key].defaults };
    for (const row of rows) {
      if (!SETTINGS[row.setting_key]) continue;
      try {
        out[row.setting_key] = { ...SETTINGS[row.setting_key].defaults, ...JSON.parse(row.value_json) };
      } catch {
        /* keep defaults when a stored value is unreadable */
      }
    }
    if (!out.seo.baseUrl) out.seo.baseUrl = config.baseUrl;
    return out;
  };
  return conn ? load() : cache.remember('settings', load);
}

export async function getSetting(key) {
  return (await getAllSettings())[key];
}

export async function saveSetting(key, value, userId, conn = null) {
  await query(
    'INSERT INTO settings (setting_key, value_json, updated_by) VALUES (?,?,?) ON DUPLICATE KEY UPDATE value_json = VALUES(value_json), updated_by = VALUES(updated_by)',
    [key, JSON.stringify(value), userId ?? null],
    conn,
  );
}
