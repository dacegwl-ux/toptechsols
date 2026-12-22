// Shared constants used by both the Express API and the React client.

export const ROLES = ['super_admin', 'editor', 'leads_manager'];

export const ROLE_LABELS = {
  super_admin: 'Super admin',
  editor: 'Editor',
  leads_manager: 'Leads manager',
};

export const QUOTE_STATUSES = ['new', 'contacted', 'in_progress', 'closed', 'spam'];

export const QUOTE_STATUS_LABELS = {
  new: 'New',
  contacted: 'Contacted',
  in_progress: 'In progress',
  closed: 'Closed',
  spam: 'Spam',
};

// Allowlisted icon keys (rendered with Lucide on the client).
export const ICON_NAMES = [
  'code',
  'monitor-code',
  'layers',
  'shopping-cart',
  'headset',
  'pen-tool',
  'rocket',
  'handshake',
  'star',
  'messages',
  'message',
  'zap',
  'shield-check',
  'clock',
  'circle-help',
  'badge-dollar',
  'refresh',
  'wrench',
  'globe',
  'smartphone',
  'search',
  'mail',
  'phone',
  'map-pin',
  'user',
  'calendar',
  'check',
  'sparkles',
  'lock',
  'file-text',
];

// Built-in brand marks for the "Tools I Use" grid (Simple Icons, or a Lucide fallback).
export const TOOL_LOGO_KEYS = ['vscode', 'react', 'nextjs', 'nodejs', 'python', 'express', 'mariadb', 'postgresql', 'mongodb', 'tailwindcss', 'figma', 'github', 'javascript', 'typescript', 'html5', 'css', 'reactrouter', 'threejs', 'mysql', 'mongoose', 'prisma', 'vite', 'git', 'hostinger', 'vitest', 'searchconsole', 'playwright', 'generic'];

export const SOCIAL_PLATFORMS = [
  'linkedin',
  'fiverr',
  'upwork',
  'github',
  'instagram',
  'facebook',
  'x',
  'youtube',
  'tiktok',
  'behance',
  'dribbble',
  'threads',
  'pinterest',
  'whatsapp',
  'website',
];

export const SOCIAL_LABELS = {
  linkedin: 'LinkedIn',
  fiverr: 'Fiverr',
  upwork: 'Upwork',
  github: 'GitHub',
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X (Twitter)',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  behance: 'Behance',
  dribbble: 'Dribbble',
  threads: 'Threads',
  pinterest: 'Pinterest',
  whatsapp: 'WhatsApp',
  website: 'Other website',
};

// Platforms where clients can hire you directly; shown as a highlighted card on the Contact page.
export const HIRE_PLATFORMS = ['fiverr', 'upwork'];

// The four services shown as large tiles at the top of the quote and consultation forms.
// Every other published service sits behind "See more services".
export const QUICK_SERVICES = [
  { title: 'New Business Website', icon: 'store', text: 'A professional website for a new or growing business' },
  { title: 'Export Website', icon: 'ship', text: 'Show your products to buyers worldwide' },
  { title: 'Point of Sale (POS) System', icon: 'scan', text: 'Billing, stock and sales for your shop' },
  { title: 'Android App Development', icon: 'phone', text: 'A custom Android app for your business' },
];

export const NAV_LOCATIONS = ['header', 'footer_quick', 'footer_services', 'footer_legal'];

export const NAV_LOCATION_LABELS = {
  header: 'Header navigation',
  footer_quick: 'Footer — Quick links',
  footer_services: 'Footer — Services',
  footer_legal: 'Footer — Legal',
};

// Slugs that can never be used for CMS pages because they are real routes.
export const RESERVED_SLUGS = ['admin', 'api', 'media', 'assets', 'portfolio', 'services', 'sitemap.xml', 'robots.txt', 'home'];

export const DEFAULT_QUOTE_OPTIONS = {
  projectTypes: ['Website Development', 'UI/UX Design', 'E-commerce Solutions', 'Website Maintenance', 'Other'],
  budgetRanges: ['Not sure yet', 'Under $500', '$500–$1,000', '$1,000–$3,000', '$3,000+', 'Custom'],
  timelines: ['As soon as possible', 'Within 1 month', '1–3 months', 'Flexible'],
};
