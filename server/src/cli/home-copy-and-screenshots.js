// Homepage descriptions of at least two lines, and website screenshots for the three portfolio
// projects. Every text change applies only while the old starter text is still in place, so
// anything already edited in the admin is kept. Screenshots are added only to a project that
// has no gallery images yet.
import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { query, queryOne } from '../db.js';
import { createAsset } from '../services/media.js';

// Section intros on the homepage: section id → [old text, new text].
export const HOME_INTROS = {
  'business-challenges': ['', 'Choose the problem that sounds most like yours. Each card leads to the service, free audit or solution that helps you fix it, with clear next steps.'],
  services: [
    'Get your customized solutions — complete web solutions to take your business online.',
    'Get your customized solutions — complete web solutions to take your business online. From websites and apps to automation and marketing, each service is planned around your goals.',
  ],
  portfolio: [
    'Explore our projects and concepts.',
    'Websites we have designed and built for real businesses. Open a case study to see the goals, the approach and screenshots of the finished site.',
  ],
  tools: [
    'Modern tools for reliable software.',
    'Modern tools for reliable software. We use proven languages, frameworks and services that keep your website fast, secure and easy to maintain.',
  ],
};

// "What's holding your business back?" card text: old → new.
export const CHALLENGE_TEXT = {
  'Improve your customer journey.': 'Clear pages, strong calls to action and simple enquiry forms that turn more of your visitors into real leads.',
  'Find technical and content opportunities.': 'Technical SEO fixes, better page content and a clear site structure so customers can find your business in search.',
  'Identify performance issues.': 'A faster, modern website that loads quickly on every device and gives visitors a better first impression.',
  'Connect systems and reduce repetitive work.': 'Connect your tools and automate repetitive tasks, so your team spends less time on manual work.',
  'Build a system around your requirements.': 'Software built around the way you work, from internal dashboards to customer portals and booking systems.',
  'Explore practical automation.': 'Practical AI and automation for everyday tasks such as replying to enquiries, sorting data and preparing reports.',
};

// Service card summaries that fit on one line: old → new.
export const SERVICE_SUMMARIES = {
  'Build reliable applications, APIs and business systems around your workflows.': 'Build reliable applications, APIs and business systems around your workflows, so your software fits the way your team works.',
  'Connected mobile experiences for Android and iOS.': 'Connected mobile experiences for Android and iOS, from the first design to an app your customers can use every day.',
  'Deploy and maintain scalable applications with reliable infrastructure.': 'Deploy and maintain scalable applications with reliable infrastructure, so your software stays online as your business grows.',
  'Make informed technology decisions and keep your software maintained.': 'Make informed technology decisions and keep your software maintained, with clear advice on what to build next.',
  'Consistent, on-brand posts and a content calendar managed for you.': 'Consistent, on-brand posts and a content calendar managed for you, so your pages stay active between campaigns.',
  'Create an online store with an intuitive purchasing journey.': 'Create an online store with an intuitive purchasing journey, from product pages and the basket to a secure checkout.',
  'Improve discoverability and identify technical performance opportunities.': 'Improve discoverability and identify technical performance opportunities, so more customers find you in search.',
  'Plan campaigns and measure how visitors engage with your business.': 'Plan campaigns and measure how visitors engage with your business, so your budget goes where it works best.',
};

// Website screenshots supplied by the owner (database/seeds/assets/portfolio). They form each
// project's gallery, which also plays as the slideshow on the homepage project cards.
export const PROJECT_SCREENSHOTS = [
  {
    match: ['uzengu%', 'UzEngu%'],
    shots: [
      ['uzengu-site-1.webp', 'UzEngu homepage hero: Learn English to Grow Internationally', 'Homepage with the 90-day English plan'],
      ['uzengu-site-2.webp', 'UzEngu English courses: General English, CEFR / Multilevel and IELTS preparation', 'Course catalogue with prices'],
      ['uzengu-site-3.webp', 'UzEngu free vocabulary cards for fruits with pronunciation and Uzbek meanings', 'Free vocabulary cards with pronunciation'],
      ['uzengu-site-4.webp', 'UzEngu lesson vocabulary section with pictures, pronunciation tips and example sentences', 'Lesson vocabulary with pronunciation tips'],
      ['uzengu-site-5.webp', 'UzEngu speaking practice where the browser converts speech to text and compares the words', 'Speaking practice with speech recognition'],
      ['uzengu-site-6.webp', 'UzEngu admin analytics with live visitors, page views and visit time', 'Admin panel with privacy-friendly analytics'],
    ],
  },
  {
    match: ['lernede%', 'Lernede%'],
    shots: [
      ['lernede-site-1.webp', 'LerneDeutsch day 1 lesson: greetings and introducing yourself, with a study path and checklist', 'Daily lesson with study path and checklist'],
      ['lernede-site-2.webp', 'LerneDeutsch speaking practice with Lena, the animated course guide', 'Say it aloud with Lena, the animated guide'],
      ['lernede-site-3.webp', 'LerneDeutsch word list with German, pronunciation, English and Urdu', 'Words in German, English and Urdu with audio'],
    ],
  },
  {
    match: ['vekzor%', 'Vekzor%'],
    shots: [
      ['vekzors-site-1.webp', 'Vekzor sportswear catalogue with 13 divisions, starting with cycling wear', 'Product catalogue by division'],
      ['vekzors-site-2.webp', 'Vekzor product page for a sublimated esports jersey with gallery and wholesale price tiers', 'Product page with wholesale price tiers'],
      ['vekzors-site-3.webp', 'Vekzor footer with payment methods and delivery partners', 'Payment methods and delivery partners'],
    ],
  },
];

// The screenshots added by the first version of this upgrade, titled "<project> screenshot N".
const FIRST_SET_TITLE = (name) => `${name} screenshot %`;

export function applyHomeCopy(sections) {
  return sections.map((s) => {
    const intro = HOME_INTROS[s.id];
    let data = s.data;
    if (intro && (data?.intro ?? '').trim() === intro[0]) data = { ...data, intro: intro[1] };
    if (s.id === 'business-challenges' && Array.isArray(data?.items)) {
      data = { ...data, items: data.items.map((it) => (Object.hasOwn(CHALLENGE_TEXT, (it.text ?? '').trim()) ? { ...it, text: CHALLENGE_TEXT[it.text.trim()] } : it)) };
    }
    return data === s.data ? s : { ...s, data };
  });
}

export async function updateServiceSummaries(conn) {
  for (const [from, to] of Object.entries(SERVICE_SUMMARIES)) {
    await query('UPDATE services SET summary = ? WHERE summary = ?', [to, from], conn);
  }
}

export async function addProjectScreenshots(conn, log = () => {}) {
  for (const { match, shots } of PROJECT_SCREENSHOTS) {
    const project = await queryOne('SELECT id, name FROM projects WHERE slug LIKE ? OR name LIKE ? ORDER BY id LIMIT 1', match, conn);
    if (!project) continue;
    const has = await queryOne('SELECT COUNT(*) AS n FROM project_images WHERE project_id = ?', [project.id], conn);
    if (Number(has.n) > 0) continue;
    for (const [i, [file, alt, caption]] of shots.entries()) {
      const title = `${project.name} website screenshot ${i + 1}`;
      const existing = await queryOne('SELECT id FROM media_assets WHERE title = ? ORDER BY id LIMIT 1', [title], conn);
      const mediaId = existing
        ? Number(existing.id)
        : await createAsset(await fs.readFile(path.join(config.paths.seeds, 'assets', 'portfolio', file)), { originalName: file, title, altText: alt });
      await query('INSERT INTO project_images (project_id, media_id, alt_text, caption, sort_order) VALUES (?,?,?,?,?)', [project.id, mediaId, alt, caption, i], conn);
    }
    log(`screenshots: ${project.name}`);
  }
}

// Takes out the first set of screenshots (only those rows, so images added in the admin stay) and
// deletes their media files when nothing else uses them. addProjectScreenshots then fills any
// gallery that is left empty with the owner's screenshots.
export async function removeFirstScreenshots(conn) {
  for (const { match } of PROJECT_SCREENSHOTS) {
    const project = await queryOne('SELECT id, name FROM projects WHERE slug LIKE ? OR name LIKE ? ORDER BY id LIMIT 1', match, conn);
    if (!project) continue;
    const rows = await query(
      'SELECT i.id, i.media_id FROM project_images i JOIN media_assets m ON m.id = i.media_id WHERE i.project_id = ? AND m.title LIKE ?',
      [project.id, FIRST_SET_TITLE(project.name)],
      conn,
    );
    if (!rows.length) continue;
    await query(`DELETE FROM project_images WHERE id IN (${rows.map(() => '?').join(',')})`, rows.map((r) => r.id), conn);
    for (const r of rows) {
      const used = await queryOne('SELECT COUNT(*) AS n FROM project_images WHERE media_id = ?', [r.media_id], conn);
      if (Number(used.n) === 0) await query('UPDATE media_assets SET deleted_at = COALESCE(deleted_at, UTC_TIMESTAMP()) WHERE id = ?', [r.media_id], conn);
    }
  }
}
