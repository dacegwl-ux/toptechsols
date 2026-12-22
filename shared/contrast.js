// WCAG 2.x contrast helpers. Used to guard admin theme changes so a colour
// edit can never make body text or buttons unreadable.

const HEX = /^#[0-9a-fA-F]{6}$/;

export function isHexColor(value) {
  return typeof value === 'string' && HEX.test(value);
}

function channel(v) {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  const [hi, lo] = la > lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export const DEFAULT_THEME = {
  navy: '#252525',
  blue: '#1565C0',
  blueStrong: '#1565C0',
  ice: '#EAF2FC',
  red: '#C62828',
  headingFont: 'schibsted',
  bodyFont: 'schibsted',
};

export const FONT_OPTIONS = {
  schibsted: '"Schibsted Grotesk Variable", "Schibsted Grotesk", "Inter Variable", ui-sans-serif, system-ui, sans-serif',
  manrope: '"Manrope Variable", "Manrope", ui-sans-serif, system-ui, sans-serif',
  inter: '"Inter Variable", "Inter", ui-sans-serif, system-ui, sans-serif',
  system: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
};

// Returns a list of human-readable problems; empty list means the theme is safe.
export function validateTheme(theme) {
  const problems = [];
  theme = {...DEFAULT_THEME,...theme};
  for (const key of ['navy', 'blue', 'blueStrong', 'ice','red']) {
    if (!isHexColor(theme?.[key])) problems.push(`${key} must be a 6-digit hex colour such as #0B1F3A.`);
  }
  if (problems.length) return problems;
  const checks = [
    ['Red on white',theme.red,'#FFFFFF',4.5],
    ['Text colour (navy) on white', theme.navy, '#FFFFFF', 7],
    ['Text colour (navy) on the ice panel colour', theme.navy, theme.ice, 7],
    ['White text on the strong blue (buttons, links)', '#FFFFFF', theme.blueStrong, 4.5],
    ['Strong blue text on white', theme.blueStrong, '#FFFFFF', 4.5],
    ['Strong blue text on the ice panel colour', theme.blueStrong, theme.ice, 4.5],
    ['Accent blue on white (headings and colored cards)', theme.blue, '#FFFFFF', 4.5],
  ];
  for (const [label, fg, bg, min] of checks) {
    const ratio = contrastRatio(fg, bg);
    if (ratio < min) problems.push(`${label} has a contrast ratio of ${ratio.toFixed(2)}:1; at least ${min}:1 is required.`);
  }
  if (!FONT_OPTIONS[theme.headingFont]) problems.push('Unknown heading font.');
  if (!FONT_OPTIONS[theme.bodyFont]) problems.push('Unknown body font.');
  return problems;
}

export function themeToCss(theme) {
  const t = { ...DEFAULT_THEME, ...(theme || {}) };
  if (validateTheme(t).length) return '';
  const same = Object.keys(DEFAULT_THEME).every((k) => String(t[k]).toLowerCase() === String(DEFAULT_THEME[k]).toLowerCase());
  if (same) return '';
  return `html:root{--color-navy:${t.navy};--color-blue:${t.blue};--color-blue-strong:${t.blueStrong};--color-ice:${t.ice};--font-heading:${FONT_OPTIONS[t.headingFont]};--font-body:${FONT_OPTIONS[t.bodyFont]};}`;
}

export function themeVariables(theme) {
  const t = {...DEFAULT_THEME,...theme};
  const v = validateTheme(t).length ? DEFAULT_THEME : t;
  return {'--color-navy':v.navy,'--color-blue':v.blue,'--color-blue-strong':v.blueStrong,'--color-ice':v.ice,'--color-deep':v.blueStrong,'--color-cyan':v.ice,'--tts-blue':v.blue,'--tts-blue-dark':`color-mix(in srgb, ${v.blueStrong} 85%, black)`,'--tts-red':v.red,'--tts-red-soft':`color-mix(in srgb, ${v.red} 10%, white)`,'--font-heading':FONT_OPTIONS[v.headingFont],'--font-body':FONT_OPTIONS[v.bodyFont]};
}
