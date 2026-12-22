// Content model for page sections ("blocks").
// Every public page is an ordered list of sections: { id, type, visible, data }.
// Each section type declares typed fields. The admin UI renders its editor
// from these descriptors and the API sanitises/validates saved content with
// the same descriptors, so the two can never drift apart.

import { ICON_NAMES } from './constants.js';

const text = (key, label, max = 160, extra = {}) => ({ key, label, type: 'text', max, ...extra });
const area = (key, label, max = 600, extra = {}) => ({ key, label, type: 'textarea', max, ...extra });
const rich = (key, label) => ({ key, label, type: 'richtext' });
const icon = (key = 'icon', label = 'Icon') => ({ key, label, type: 'icon' });
const image = (key, label, help) => ({ key, label, type: 'image', help });
const toggle = (key, label, def = true) => ({ key, label, type: 'toggle', default: def });
const cta = (key, label) => ({
  key,
  label,
  type: 'group',
  fields: [text('label', 'Button label', 60), { key: 'url', label: 'Link', type: 'url' }],
});
const iconItems = (key, label, itemLabel, max = 8) => ({
  key,
  label,
  type: 'list',
  itemLabel,
  max,
  fields: [icon(), text('title', 'Title', 80), area('text', 'Text', 240)],
});
const tone = {
  key: 'tone',
  label: 'Background',
  type: 'select',
  options: [
    { value: 'light', label: 'Light (page background)' },
    { value: 'alt', label: 'Soft blue band' },
    { value: 'dark', label: 'Dark navy band' },
  ],
  default: 'light',
};
const heading3 = [text('eyebrow', 'Eyebrow (small label)', 60), text('heading', 'Heading', 120), area('intro', 'Intro text', 400)];

export const SECTION_TYPES = {
  solution_grid: {label:'Solution cards',description:'Colored cards for published solutions and services. Manage canonical service records under Services.',fields:[...heading3,tone]},
  architecture_diagram: {label:'Architecture illustration',description:'Full-stack architecture illustration; technologies are maintained in Tools.',fields:[...heading3,{key:'items',label:'Architecture stages',type:'list',itemLabel:'Stage',max:10,fields:[icon(),text('title','Title',80),area('text','Description',240),text('technology','Technology',160)]}]},
  process_roadmap: {label:'Development roadmap',description:'Editable process steps and ordering.',fields:[...heading3,iconItems('steps','Process steps','Step',10)]},
  hero: {
    label: 'Hero',
    description: 'Headline, intro paragraph, calls to action, image and the before/after demo.',
    fields: [
      text('eyebrow', 'Eyebrow (small label)', 120),
      text('titleLine', 'Headline — main line (use " / " for a line break)', 120),
      text('titleAccent', 'Headline — accent line (blue)', 80),
      area('paragraph', 'Paragraph', 400),
      cta('primaryCta', 'Primary button'),
      cta('secondaryCta', 'Secondary button'),
      text('note', 'Small note under the buttons', 200),
      image('image', 'Hero image', 'Use a verified portrait or an illustration. Never publish an AI-generated sample as a real photo.'),
      {
        key: 'imageMode',
        label: 'Hero image style',
        type: 'select',
        options: [
          { value: 'illustration', label: 'Illustration (rounded panel)' },
          { value: 'portrait', label: 'Portrait (large, anchored bottom-right)' },
        ],
        default: 'illustration',
      },
      {
        key: 'comparison',
        label: 'Before / after demo',
        type: 'group',
        fields: [
          toggle('enabled', 'Show the before/after demo'),
          text('beforeLabel', 'Before label', 30),
          text('afterLabel', 'After label', 30),
          text('caption', 'Caption (must make clear this is a conceptual demo)', 160),
          image('beforeImage', 'Before image (optional)', 'Leave empty to use the built-in illustrative mock-up.'),
          image('afterImage', 'After image (optional)', 'Leave empty to use the built-in illustrative mock-up.'),
        ],
      },
    ],
  },
  capabilities: {
    label: 'Capabilities strip',
    description: 'Compact strip of capabilities. Do not add numerical claims.',
    fields: [iconItems('items', 'Capabilities', 'Capability', 6)],
  },
  services: {
    label: 'Services cards',
    description: 'Shows published services from the Services manager.',
    fields: [...heading3, tone],
  },
  services_detail: {
    label: 'Services — full details',
    description: 'Lists every published service with its full description.',
    fields: [...heading3],
  },
  projects: {
    label: 'Projects',
    description: 'Shows published projects from the Portfolio manager.',
    fields: [
      ...heading3,
      {
        key: 'mode',
        label: 'Which projects',
        type: 'select',
        options: [
          { value: 'featured', label: 'Featured projects only' },
          { value: 'all', label: 'All published projects' },
        ],
        default: 'featured',
      },
      cta('cta', 'Button'),
      tone,
    ],
  },
  differentiators: {
    label: 'Why work with me',
    description: 'Differentiators. Keep claims factual.',
    fields: [...heading3, iconItems('items', 'Differentiators', 'Differentiator', 6)],
  },
  process: {
    label: 'How I work',
    description: 'Numbered process steps. Do not imply fixed delivery times.',
    fields: [
      ...heading3,
      {
        key: 'steps',
        label: 'Steps',
        type: 'list',
        itemLabel: 'Step',
        max: 8,
        fields: [
          icon(),
          text('title', 'Title', 80),
          area('text', 'Text', 240),
          image('image', 'Image (optional)', 'When every step has an image, the steps are shown as picture cards.'),
        ],
      },
    ],
  },
  tools: {
    label: 'Tools',
    description: 'Shows published tools from the Tools manager.',
    fields: [text('heading', 'Heading', 120), area('intro', 'Intro text', 300), tone],
  },
  about: {
    label: 'About (compact)',
    description: 'Short introduction with bullet points and a button.',
    fields: [
      text('eyebrow', 'Eyebrow (small label)', 60),
      text('heading', 'Heading', 120),
      area('body', 'Body text', 900),
      { key: 'points', label: 'Bullet points', type: 'list', itemLabel: 'Point', max: 8, fields: [text('label', 'Small label above the title (optional)', 40), text('title', 'Card title (optional)', 70), text('text', 'Text', 260), area('checks', 'Checklist (optional, one item per line; shown instead of the text)', 300)] },
      { key: 'highlights', label: 'Highlights beside the photo', type: 'list', itemLabel: 'Highlight', max: 4, fields: [text('title', 'Title', 60), text('text', 'Short text', 140)] },
      cta('cta', 'Button'),
      image('image', 'Image', 'A portrait (shown round) or a wide team / office image (shown beside the text). Leave empty to show the initials placeholder.'),
      {
        key: 'imageStyle',
        label: 'Image style',
        type: 'select',
        options: [
          { value: 'portrait', label: 'Round portrait' },
          { value: 'wide', label: 'Wide image beside the text' },
        ],
        default: 'portrait',
      },
      tone,
    ],
  },
  packages: {
    label: 'Packages (static / dynamic)',
    description: 'Website packages grouped into Static and Dynamic tabs. Prices are optional — leave “Custom quote” if you prefer to quote per project.',
    fields: [
      ...heading3,
      text('staticLabel', 'Static tab label', 40),
      area('staticIntro', 'Static tab — short explanation', 300),
      text('dynamicLabel', 'Dynamic tab label', 40),
      area('dynamicIntro', 'Dynamic tab — short explanation', 300),
      text('marketingLabel', 'Digital marketing tab label', 40),
      area('marketingIntro', 'Digital marketing tab — short explanation', 300),
      {
        key: 'items',
        label: 'Packages',
        type: 'list',
        itemLabel: 'Package',
        max: 12,
        fields: [
          {
            key: 'group',
            label: 'Tab',
            type: 'select',
            options: [
              { value: 'static', label: 'Static websites' },
              { value: 'dynamic', label: 'Dynamic websites' },
              { value: 'marketing', label: 'Digital marketing' },
            ],
            default: 'static',
          },
          text('name', 'Package name', 60),
          area('tagline', 'Who it is for', 200),
          text('price', 'Price (e.g. “Custom quote”, “From $499”)', 40),
          text('priceNote', 'Price note (optional, e.g. “one-time”)', 60),
          area('features', 'Features — one per line', 1500),
          toggle('highlighted', 'Mark as “Recommended”', false),
          text('ctaLabel', 'Button label', 40),
          { key: 'ctaUrl', label: 'Button link', type: 'url' },
        ],
      },
    ],
  },
  link_grid: {
    label: 'Link cards',
    description: 'A grid of linked cards (industries, guides, related pages). Good for internal linking and SEO.',
    fields: [
      ...heading3,
      {
        key: 'items',
        label: 'Cards',
        type: 'list',
        itemLabel: 'Card',
        max: 30,
        fields: [
          icon(),
          text('title', 'Title', 100),
          area('text', 'Short description', 240),
          { key: 'url', label: 'Link', type: 'url' },
          image('image', 'Card image (optional)', 'A wide image (about 16:9). Cards with images are shown as picture cards.'),
        ],
      },
      cta('cta', 'Button under the cards (optional)'),
      tone,
    ],
  },
  team: {
    label: 'Team',
    description: 'Shows published people from the Team manager (photo, name, role, profile, expertise, responsibilities).',
    fields: [
      ...heading3,
      {
        key: 'layout',
        label: 'Layout',
        type: 'select',
        options: [
          { value: 'cards', label: 'Compact cards (photo, name, role, bio)' },
          { value: 'profiles', label: 'Full profiles side by side (with expertise and responsibilities)' },
        ],
        default: 'cards',
      },
    ],
  },
  mission: {
    label: 'Mission statement',
    description: 'Mission statement, the team’s education and experience (from Team), and the Fiverr / Upwork Top Rated badges. Supporting points show only when no team member has credentials.',
    fields: [
      text('eyebrow', 'Eyebrow (small label)', 60),
      text('heading', 'Heading', 120),
      area('statement', 'Mission statement', 2000),
      iconItems('points', 'Supporting points', 'Point', 6),
      toggle('badges', 'Show the Fiverr and Upwork Top Rated badges'),
    ],
  },
  quote: {
    label: 'Quote form',
    description: 'The Get a Free Quote form. Field options are managed in Settings → Quote form.',
    fields: [...heading3, text('submitLabel', 'Submit button label', 60)],
  },
  faq: {
    label: 'FAQ',
    description: 'Shows published FAQs from the FAQ manager.',
    fields: [...heading3, iconItems('assurances', 'Assurance strip (optional)', 'Assurance', 4), tone],
  },
  audit_tool: {
    label: 'Free website audit tool',
    description: 'The instant website check plus the full manual audit request form. Requests appear in Leads → Free website audit.',
    fields: [...heading3],
  },
  consultation_form: {
    label: 'Free consultation form',
    description: 'Consultation booking form (preferred date and time). Add a booking link in Settings → Leads to also offer a calendar.',
    fields: [...heading3, { key: 'points', label: 'What to expect (bullet points)', type: 'list', itemLabel: 'Point', max: 6, fields: [text('text', 'Text', 160)] }],
  },
  article_list: {
    label: 'Articles & guides list',
    description: 'Lists published pages that have a blog category (Page settings → Category), newest first, with search and category filters.',
    fields: [
      ...heading3,
      {
        key: 'limit',
        label: 'How many to show',
        type: 'select',
        options: [
          { value: '3', label: 'Latest 3' },
          { value: '6', label: 'Latest 6' },
          { value: 'all', label: 'All articles' },
        ],
        default: 'all',
      },
      toggle('showSearch', 'Show search and category filters'),
      cta('cta', 'Button under the list (optional)'),
      tone,
    ],
  },
  lead_choices: {
    label: 'Free audit & consultation cards',
    description: 'Two highlighted cards that invite visitors to the free website audit and the free consultation.',
    fields: [
      ...heading3,
      {
        key: 'audit',
        label: 'Card 1 (audit)',
        type: 'group',
        fields: [icon(), text('title', 'Title', 80), area('text', 'Text', 300), text('ctaLabel', 'Button label', 40), { key: 'url', label: 'Button link', type: 'url' }],
      },
      {
        key: 'consult',
        label: 'Card 2 (consultation)',
        type: 'group',
        fields: [icon(), text('title', 'Title', 80), area('text', 'Text', 300), text('ctaLabel', 'Button label', 40), { key: 'url', label: 'Button link', type: 'url' }],
      },
      tone,
    ],
  },
  page_header: {
    label: 'Page header',
    description: 'Title and optional image for supporting pages. Renders the page H1.',
    fields: [...heading3,area('note','Highlighted message (optional)',400),image('image','Header image (optional)','Leave empty to use the themed illustration.')],
  },
  rich_text: {
    label: 'Rich text',
    description: 'Formatted text block (headings, paragraphs, lists, links).',
    fields: [text('heading', 'Heading (optional)', 120), rich('html', 'Content')],
  },
  image_text: {
    label: 'Image + text',
    description: 'Text beside an image.',
    fields: [
      text('heading', 'Heading', 120),
      rich('html', 'Content'),
      image('image', 'Image'),
      {
        key: 'imageSide',
        label: 'Image position',
        type: 'select',
        options: [
          { value: 'right', label: 'Right' },
          { value: 'left', label: 'Left' },
        ],
        default: 'right',
      },
    ],
  },
  cta_banner: {
    label: 'Call-to-action banner',
    description: 'A highlighted banner with one button.',
    fields: [text('heading', 'Heading', 120), area('text', 'Text', 300), cta('cta', 'Button'), image('image', 'Image beside the text (optional)')],
  },
  contact_details: {
    label: 'Contact details',
    description: 'Shows the verified contact details from Settings. Empty details are hidden.',
    fields: [text('heading', 'Heading', 120), area('intro', 'Intro text', 400)],
  },
};

export const SECTION_TYPE_KEYS = Object.keys(SECTION_TYPES);

// Section ids double as in-page anchors (e.g. /#faq), so they must be URL-safe.
const ID_RE = /^[a-z][a-z0-9-]{0,39}$/;

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function cleanText(value, max, multiline) {
  if (value === null || value === undefined) return '';
  let s = String(value).replace(CONTROL, '');
  if (!multiline) s = s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}

// Allows same-site paths, in-page anchors, http(s), mailto and tel. Everything
// else (javascript:, data:, protocol-relative //host) is rejected.
export function safeUrl(value) {
  const s = cleanText(value, 1024, false);
  if (!s) return '';
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  if (s.startsWith('#')) return s;
  if (/^https?:\/\/[^\s]+$/i.test(s)) {
    try {
      const u = new URL(s);
      return u.protocol === 'http:' || u.protocol === 'https:' ? u.toString() : '';
    } catch {
      return '';
    }
  }
  if (/^mailto:[^\s@]+@[^\s@]+$/i.test(s)) return s;
  if (/^tel:\+?[\d\s().-]{5,30}$/i.test(s)) return s;
  return '';
}

export function isExternalUrl(url) {
  return /^https?:\/\//i.test(String(url || ''));
}

function sanitizeField(field, value, ctx) {
  switch (field.type) {
    case 'text':
      return cleanText(value, field.max ?? 160, false);
    case 'textarea':
      return cleanText(value, field.max ?? 600, true);
    case 'richtext':
      return ctx.sanitizeHtml(typeof value === 'string' ? value.slice(0, 60000) : '');
    case 'url':
      return safeUrl(value);
    case 'icon':
      return ICON_NAMES.includes(value) ? value : ICON_NAMES[0];
    case 'toggle':
      return typeof value === 'boolean' ? value : (field.default ?? false);
    case 'select': {
      const allowed = field.options.map((o) => o.value);
      return allowed.includes(value) ? value : (field.default ?? allowed[0]);
    }
    case 'image': {
      const id = Number(value?.mediaId);
      return {
        mediaId: Number.isInteger(id) && id > 0 ? id : null,
        alt: cleanText(value?.alt, 300, false),
      };
    }
    case 'group':
      return sanitizeFields(field.fields, value && typeof value === 'object' ? value : {}, ctx);
    case 'list': {
      const arr = Array.isArray(value) ? value.slice(0, field.max ?? 12) : [];
      return arr.map((item) => sanitizeFields(field.fields, item && typeof item === 'object' ? item : {}, ctx));
    }
    default:
      return null;
  }
}

function sanitizeFields(fields, data, ctx) {
  const out = {};
  for (const field of fields) out[field.key] = sanitizeField(field, data[field.key], ctx);
  return out;
}

// Validates and sanitises a whole page content document.
// ctx.sanitizeHtml is injected (sanitize-html on the server) to keep this file dependency-free.
export function sanitizeContent(content, ctx) {
  const errors = [];
  const sectionsIn = Array.isArray(content?.sections) ? content.sections : null;
  if (!sectionsIn) return { content: { sections: [] }, errors: ['Content must contain a "sections" array.'] };
  if (sectionsIn.length > 40) errors.push('A page can contain at most 40 sections.');
  const seen = new Set();
  const sections = [];
  sectionsIn.slice(0, 40).forEach((raw, index) => {
    const def = SECTION_TYPES[raw?.type];
    if (!def) {
      errors.push(`Section ${index + 1} has an unknown type.`);
      return;
    }
    const id = typeof raw.id === 'string' ? raw.id.toLowerCase() : '';
    if (!ID_RE.test(id)) {
      errors.push(`Section ${index + 1} needs an id made of lowercase letters, digits and hyphens (it is used as the page anchor).`);
      return;
    }
    if (seen.has(id)) {
      errors.push(`Section id "${id}" is used more than once.`);
      return;
    }
    seen.add(id);
    sections.push({
      id,
      type: raw.type,
      visible: raw.visible !== false,
      data: sanitizeFields(def.fields, raw.data && typeof raw.data === 'object' ? raw.data : {}, ctx),
    });
  });
  return { content: { sections }, errors };
}

export function emptySectionData(type) {
  const def = SECTION_TYPES[type];
  if (!def) return {};
  return sanitizeFields(def.fields, {}, { sanitizeHtml: (v) => v });
}

// Collects every media id referenced anywhere inside a JSON-like value.
export function collectMediaIds(value, out = new Set()) {
  if (Array.isArray(value)) value.forEach((v) => collectMediaIds(v, out));
  else if (value && typeof value === 'object') {
    if (Number.isInteger(value.mediaId) && value.mediaId > 0) out.add(value.mediaId);
    for (const v of Object.values(value)) collectMediaIds(v, out);
  }
  return out;
}
