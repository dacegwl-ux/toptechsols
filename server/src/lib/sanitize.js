import { publicDestination, sameOriginPath } from '../../../shared/serviceArchitecture.js';
import sanitizeHtmlLib from 'sanitize-html';
import { safeUrl, sanitizeContent as sanitizeContentShared } from '../../../shared/sections.js';

// Restricted rich text: structure and emphasis only. No scripts, styles,
// iframes, event handlers or images (images are managed as media fields).
const RICH_OPTIONS = {
  allowedTags: ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'a', 'blockquote'],
  allowedAttributes: { a: ['href', 'target', 'rel'] },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
  transformTags: {
    b: 'strong',
    i: 'em',
    div: 'p',
    h1: 'h2',
    a: (tagName, attribs) => {
      const href = safeUrl(attribs.href);
      // An unsafe address is dropped; the text stays as a link-less anchor.
      if (!href) return { tagName: 'a', attribs: {} };
      const external = /^https?:\/\//i.test(href);
      return { tagName: 'a', attribs: external ? { href, target: '_blank', rel: 'noopener noreferrer' } : { href } };
    },
  },
  exclusiveFilter: (frame) => frame.tag === 'p' && !frame.text.trim() && !frame.mediaChildren?.length,
};

export function sanitizeRichText(html) {
  return sanitizeHtmlLib(String(html ?? ''), RICH_OPTIONS).trim();
}

// Public HTML only: keep stored editor text intact and revalidate each destination.
export function publicRichText(html, site) {
  return sanitizeHtmlLib(String(html ?? ''), {...RICH_OPTIONS, transformTags: {...RICH_OPTIONS.transformTags,
    a: (tagName, attribs) => {
      const original = sameOriginPath(safeUrl(attribs.href),site?.seo?.baseUrl);
      const href = publicDestination(original,site?.publicRedirects,site?.seo?.baseUrl);
      // Suppress unavailable managed service targets; retain unrelated download,
      // anchor and static-asset links exactly as they were authored.
      if (!href || (/^\/services\//.test(href) && !site?.publicPaths?.includes(href.split(/[?#]/)[0].replace(/\/+$/, '') || '/'))) return {tagName:'a',attribs:{}};
      return RICH_OPTIONS.transformTags.a(tagName,{...attribs,href});
    }
  }}).trim();
}

export function plainText(value, max = 500) {
  return sanitizeHtmlLib(String(value ?? ''), { allowedTags: [], allowedAttributes: {} })
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max);
}

export function sanitizeContent(content) {
  return sanitizeContentShared(content, { sanitizeHtml: sanitizeRichText });
}

export { safeUrl };
