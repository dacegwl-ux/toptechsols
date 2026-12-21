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

// Screenshots taken from each live website (database/seeds/assets/portfolio).
export const PROJECT_SCREENSHOTS = [
  {
    match: ['uzengu%', 'UzEngu%'],
    shots: [
      ['uzengu-1.webp', 'UzEngu courses page listing General English, CEFR and IELTS preparation courses', 'Courses: General English, CEFR / Multilevel and IELTS preparation'],
      ['uzengu-2.webp', 'UzEngu free English basics page with the alphabet, numbers and phrases study route', 'Free English basics with a recommended study route'],
      ['uzengu-3.webp', 'UzEngu homepage section with everyday English topics: alphabet, numbers, phrases and vocabulary', 'Everyday English topics on the homepage'],
      ['uzengu-4.webp', 'UzEngu blog with guides about learning English and studying abroad', 'Blog with guides for English learners'],
    ],
  },
  {
    match: ['lernede%', 'Lernede%'],
    shots: [
      ['lernede-1.webp', 'Lernede homepage section showing vocabulary, conversation, grammar and exam preparation', 'The learning system: vocabulary, conversation, grammar and exam prep'],
      ['lernede-2.webp', 'Lernede weekly exam practice section with reading, listening, writing and speaking progress', 'Weekly exam practice with progress for each skill'],
      ['lernede-3.webp', 'Lernede German A1 course page in Urdu and English', 'German A1 course page in Urdu and English'],
      ['lernede-4.webp', 'Lernede German vocabulary by topic page with Urdu meanings', 'German vocabulary by topic with Urdu meanings'],
    ],
  },
  {
    match: ['vekzor%', 'Vekzor%'],
    shots: [
      ['vekzors-1.webp', 'Vekzors wholesale sportswear catalogue with filters for category, price, gender and age', 'Product catalogue with filters'],
      ['vekzors-2.webp', 'Vekzors custom sportswear manufacturing and private label services page', 'Custom manufacturing and private label services'],
      ['vekzors-3.webp', 'Vekzors about page describing the sportswear factory in Sialkot, Pakistan', 'About the factory in Sialkot'],
      ['vekzors-4.webp', 'Vekzors wholesale quote request form with direct contact details', 'Quote request form and direct contact lines'],
    ],
  },
];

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
      const title = `${project.name} screenshot ${i + 1}`;
      const existing = await queryOne('SELECT id FROM media_assets WHERE title = ? ORDER BY id LIMIT 1', [title], conn);
      const mediaId = existing
        ? Number(existing.id)
        : await createAsset(await fs.readFile(path.join(config.paths.seeds, 'assets', 'portfolio', file)), { originalName: file.replace(/-\d+\.webp$/, `-screenshot-${i + 1}.webp`), title, altText: alt });
      await query('INSERT INTO project_images (project_id, media_id, alt_text, caption, sort_order) VALUES (?,?,?,?,?)', [project.id, mediaId, alt, caption, i], conn);
    }
    log(`screenshots: ${project.name}`);
  }
}
