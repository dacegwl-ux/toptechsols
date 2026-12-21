// Instant website check for the "Free Website Audit" tool.
// Fetches ONE public page (plus robots.txt and sitemap.xml) and reports basic SEO, mobile,
// speed and security signals. It is a quick, honest first look — not a full audit.
//
// Safety: the server fetches a visitor-supplied URL, so every connection is pinned to a
// public IP address checked at connect time (no private, loopback, link-local or metadata
// addresses, no DNS rebinding), only ports 80/443, at most 3 redirects, an 8-second timeout
// and a 2 MB response cap.
import http from 'node:http';
import https from 'node:https';
import dns from 'node:dns';
import net from 'node:net';
import zlib from 'node:zlib';
import { normaliseWebsiteUrl } from '../../../shared/leads.js';

const TIMEOUT_MS = 8000;
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const UA = 'TopTechSolutions-WebsiteCheck/1.0 (+free website audit)';

export class AuditError extends Error {}

function isPublicIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split('.').map(Number);
    if (a === 10 || a === 127 || a === 0 || a >= 224) return false;
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 100 && b >= 64 && b <= 127) return false; // carrier-grade NAT
    if (a === 192 && b === 0) return false;
    if (a === 198 && (b === 18 || b === 19)) return false;
    return true;
  }
  if (net.isIPv6(ip)) {
    const v = ip.toLowerCase();
    if (v === '::' || v === '::1') return false;
    if (v.startsWith('::ffff:')) return isPublicIp(v.slice(7));
    if (/^f[cdef]/.test(v)) return false; // unique-local, link-local, site-local and multicast
    if (v.startsWith('64:ff9b:') || v.startsWith('2002:') || v.startsWith('2001:0:') || v.startsWith('2001::')) return false; // NAT64, 6to4, Teredo
    if (v.startsWith('::') && net.isIPv4(v.slice(2))) return isPublicIp(v.slice(2)); // IPv4-compatible
    return true;
  }
  return false;
}

// DNS lookup used by the HTTP agent: refuses to connect to any non-public address.
function safeLookup(hostname, options, callback) {
  dns.lookup(hostname, { all: true }, (err, addresses) => {
    if (err) return callback(err);
    const ok = addresses.filter((a) => isPublicIp(a.address));
    if (!ok.length || ok.length !== addresses.length) return callback(new AuditError('This address cannot be checked.'));
    if (options?.all) return callback(null, ok);
    return callback(null, ok[0].address, ok[0].family);
  });
}

function fetchOnce(url, { maxBytes = MAX_BYTES } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    if (!['http:', 'https:'].includes(u.protocol)) return reject(new AuditError('Only http and https websites can be checked.'));
    if (u.port && !['80', '443'].includes(u.port)) return reject(new AuditError('Only standard web ports can be checked.'));
    if (net.isIP(u.hostname)) return reject(new AuditError('Enter a domain name, not an IP address.'));
    const lib = u.protocol === 'https:' ? https : http;
    const started = Date.now();
    const req = lib.get(
      u,
      { lookup: safeLookup, timeout: TIMEOUT_MS, headers: { 'User-Agent': UA, Accept: 'text/html,*/*;q=0.8', 'Accept-Encoding': 'gzip, br, deflate' } },
      (res) => {
        const firstByteMs = Date.now() - started;
        const chunks = [];
        let size = 0;
        const enc = String(res.headers['content-encoding'] || '').toLowerCase();
        const stream =
          enc === 'gzip' ? res.pipe(zlib.createGunzip()) : enc === 'br' ? res.pipe(zlib.createBrotliDecompress()) : enc === 'deflate' ? res.pipe(zlib.createInflate()) : res;
        stream.on('data', (c) => {
          size += c.length;
          if (size > maxBytes) {
            req.destroy();
            resolve({
              status: res.statusCode,
              headers: res.headers,
              body: Buffer.concat(chunks).toString('utf8'),
              firstByteMs,
              totalMs: Date.now() - started,
              truncated: true,
              encoding: enc,
            });
            return;
          }
          chunks.push(c);
        });
        stream.on('end', () =>
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
            firstByteMs,
            totalMs: Date.now() - started,
            truncated: false,
            encoding: enc,
          }),
        );
        stream.on('error', () => reject(new AuditError('The website sent a response that could not be read.')));
      },
    );
    req.on('timeout', () => req.destroy(new AuditError('The website took too long to respond (over 8 seconds).')));
    req.on('error', (err) => reject(err instanceof AuditError ? err : new AuditError('The website could not be reached. Check the address and try again.')));
  });
}

async function fetchFollow(url, opts) {
  let current = url;
  const chain = [];
  for (let i = 0; i <= MAX_REDIRECTS; i += 1) {
    const res = await fetchOnce(current, opts);
    if ([301, 302, 303, 307, 308].includes(res.status) && res.headers.location) {
      chain.push(current);
      current = new URL(res.headers.location, current).toString();
      continue;
    }
    return { ...res, finalUrl: current, redirects: chain };
  }
  throw new AuditError('The website redirects too many times.');
}

const decode = (s) =>
  String(s ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
const attr = (tag, name) => {
  const m = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag);
  return m ? decode(m[1] ?? m[2] ?? m[3] ?? '') : '';
};
const metaContent = (html, key, value) => {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) if (attr(tag, key).toLowerCase() === value) return attr(tag, 'content');
  return null;
};

// Analyses the HTML and returns { score, grade, checks: [{ id, label, status: pass|warn|fail, detail }] }.
export function analyse(page, extras = {}) {
  const html = page.body;
  const head = (/<head[\s\S]*?<\/head>/i.exec(html) ?? [html])[0];
  const checks = [];
  const add = (id, label, status, detail, weight = 1) => checks.push({ id, label, status, detail, weight });

  const finalUrl = new URL(page.finalUrl);
  add(
    'https',
    'Secure connection (HTTPS)',
    finalUrl.protocol === 'https:' ? 'pass' : 'fail',
    finalUrl.protocol === 'https:' ? 'Your site loads over HTTPS.' : 'Your site does not use HTTPS. Browsers mark it “Not secure”, and it hurts trust and rankings.',
    2,
  );

  const seconds = page.totalMs / 1000;
  add(
    'speed',
    'Server response speed',
    page.firstByteMs <= 800 ? 'pass' : page.firstByteMs <= 1800 ? 'warn' : 'fail',
    `The server answered in ${(page.firstByteMs / 1000).toFixed(2)} s and the HTML finished loading in ${seconds.toFixed(2)} s (measured from our server). Aim for under 0.8 s.`,
    2,
  );

  const kb = Buffer.byteLength(html, 'utf8') / 1024;
  add(
    'weight',
    'Page HTML size',
    kb <= 150 ? 'pass' : kb <= 400 ? 'warn' : 'fail',
    `The page HTML is ${kb.toFixed(0)} KB${page.truncated ? ' or more' : ''}. Lighter pages load faster on phones.`,
  );

  add(
    'compression',
    'Text compression',
    page.encoding ? 'pass' : 'warn',
    page.encoding ? `Your server compresses pages (${page.encoding}).` : 'Your server does not compress pages. Turning on gzip or Brotli makes pages download faster.',
  );

  const title = decode((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(head) ?? [])[1]);
  add(
    'title',
    'Page title',
    !title ? 'fail' : title.length >= 30 && title.length <= 65 ? 'pass' : 'warn',
    !title ? 'The page has no title. The title is the blue link people click in Google.' : `“${title.slice(0, 90)}” — ${title.length} characters (best: 30–65).`,
    2,
  );

  const desc = metaContent(head, 'name', 'description');
  add(
    'description',
    'Meta description',
    !desc ? 'fail' : desc.length >= 70 && desc.length <= 160 ? 'pass' : 'warn',
    !desc ? 'No meta description. Google often shows it under your title, so a good one gets more clicks.' : `${desc.length} characters (best: 70–160).`,
    2,
  );

  const body = html.slice(head.length);
  const h1s = (body.match(/<h1\b[\s\S]*?<\/h1>/gi) ?? []).map((h) => decode(h.replace(/<[^>]+>/g, ' '))).filter(Boolean);
  add(
    'h1',
    'Main heading (H1)',
    h1s.length === 1 ? 'pass' : 'warn',
    h1s.length === 0
      ? 'No H1 heading found. Each page should have one clear main heading.'
      : h1s.length === 1
        ? `“${h1s[0].slice(0, 80)}”`
        : `${h1s.length} H1 headings found. Use one main heading per page.`,
    1.5,
  );

  const viewport = metaContent(head, 'name', 'viewport');
  add(
    'mobile',
    'Mobile-friendly setup',
    viewport && /width\s*=\s*device-width/i.test(viewport) ? 'pass' : 'fail',
    viewport ? 'The page has a mobile viewport tag.' : 'No mobile viewport tag. The page may look tiny or broken on phones.',
    2,
  );

  const imgs = body.match(/<img\b[^>]*>/gi) ?? [];
  const noAlt = imgs.filter((t) => !/\balt\s*=/i.test(t)).length;
  add(
    'alt',
    'Image descriptions (alt text)',
    !imgs.length || noAlt === 0 ? 'pass' : noAlt / imgs.length <= 0.2 ? 'warn' : 'fail',
    !imgs.length
      ? 'No images found on this page.'
      : noAlt === 0
        ? `All ${imgs.length} images have alt text.`
        : `${noAlt} of ${imgs.length} images have no alt text. Alt text helps Google and screen-reader users.`,
  );

  const canonical = (head.match(/<link\b[^>]*>/gi) ?? []).find((t) => attr(t, 'rel').toLowerCase() === 'canonical');
  add('canonical', 'Canonical URL', canonical ? 'pass' : 'warn', canonical ? 'A canonical URL is set.' : 'No canonical tag. It helps Google pick the right version of the page.');

  const lang = attr((/<html\b[^>]*>/i.exec(html) ?? [''])[0], 'lang');
  add('lang', 'Language declared', lang ? 'pass' : 'warn', lang ? `Language: ${lang}.` : 'The page does not declare its language (the lang attribute).');

  const og = metaContent(head, 'property', 'og:title') && metaContent(head, 'property', 'og:image');
  add(
    'social',
    'Social sharing preview',
    og ? 'pass' : 'warn',
    og ? 'Open Graph title and image are set.' : 'Missing Open Graph tags, so links shared on Facebook, WhatsApp or LinkedIn may show no image.',
  );

  const ld = /<script[^>]+application\/ld\+json/i.test(html);
  add(
    'schema',
    'Structured data',
    ld ? 'pass' : 'warn',
    ld ? 'Structured data (schema.org) found.' : 'No structured data. It can earn richer Google results and helps AI search understand your business.',
  );

  const robotsMeta = metaContent(head, 'name', 'robots') ?? '';
  const xRobots = String(page.headers['x-robots-tag'] ?? '');
  const blocked = /noindex/i.test(robotsMeta) || /noindex/i.test(xRobots);
  add(
    'indexable',
    'Allowed in Google',
    blocked ? 'fail' : 'pass',
    blocked ? 'This page tells search engines NOT to index it (noindex).' : 'Search engines are allowed to index this page.',
    2,
  );

  if (extras.robots !== undefined) add('robots', 'robots.txt', extras.robots ? 'pass' : 'warn', extras.robots ? 'robots.txt found.' : 'No robots.txt file found.', 0.5);
  if (extras.sitemap !== undefined)
    add(
      'sitemap',
      'XML sitemap',
      extras.sitemap ? 'pass' : 'warn',
      extras.sitemap ? 'An XML sitemap was found.' : 'No sitemap found at /sitemap.xml or in robots.txt. A sitemap helps Google find all your pages.',
      1,
    );

  const total = checks.reduce((n, c) => n + c.weight, 0);
  const got = checks.reduce((n, c) => n + c.weight * (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0), 0);
  const score = Math.round((got / total) * 100);
  const grade = score >= 85 ? 'Good' : score >= 60 ? 'Needs work' : 'Poor';
  return { score, grade, checks: checks.map(({ id, label, status, detail }) => ({ id, label, status, detail })) };
}

const cache = new Map();
const CACHE_MS = 10 * 60 * 1000;

export async function checkWebsite(rawUrl) {
  const url = normaliseWebsiteUrl(rawUrl);
  if (!url) throw new AuditError('Enter a valid website address, for example example.com.');
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.result;

  const page = await fetchFollow(url);
  if (page.status >= 400) throw new AuditError(`The website returned an error (HTTP ${page.status}).`);
  const type = String(page.headers['content-type'] || '');
  if (type && !/html/i.test(type)) throw new AuditError('That address does not return a web page.');

  const origin = new URL(page.finalUrl).origin;
  const small = { maxBytes: 200 * 1024 };
  const robotsRes = await fetchFollow(`${origin}/robots.txt`, small).catch(() => null);
  const robots = Boolean(robotsRes && robotsRes.status === 200 && /user-agent|sitemap|disallow|allow/i.test(robotsRes.body));
  let sitemap = Boolean(robots && /^\s*sitemap:/im.test(robotsRes.body));
  if (!sitemap) {
    const sm = await fetchFollow(`${origin}/sitemap.xml`, small).catch(() => null);
    sitemap = Boolean(sm && sm.status === 200 && /<(urlset|sitemapindex)\b/i.test(sm.body));
  }

  const result = { url: page.finalUrl, checkedAt: new Date().toISOString(), ...analyse(page, { robots, sitemap }) };
  cache.set(url, { at: Date.now(), result });
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  return result;
}

export const __test = { isPublicIp };
