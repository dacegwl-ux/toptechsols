import { query, queryOne } from '../db.js';
import { sanitizeRichText } from '../lib/sanitize.js';
import { stories } from '../../../database/seeds/project-stories.js';

const points = [
  { label: 'Websites & apps', title: 'Digital Experiences That Deliver', text: 'We build fast, responsive websites and easy-to-use applications that help visitors find what they need and get in touch.', checks: 'Fast, responsive websites and easy-to-use applications.\nBuilt to turn visitors into enquiries.' },
  { label: 'Integrations & automation', title: 'Connected, Automated Systems', text: 'We connect your applications, databases and workflows, and automate repetitive tasks so your team spends less time on manual work.', checks: 'Applications, databases and workflows connected.\nAutomation that takes over repetitive tasks.' },
  { label: 'Software & dashboards', title: 'Scalable Solutions. Complete Control.', text: 'We build secure, flexible software and management dashboards that give your team control and can be extended as your business changes.', checks: 'Secure, flexible software and management dashboards.\nYour team stays in control as your business grows.' },
];
const companyBody = 'We design and build websites, web applications and automations for businesses. Whether you need a customer-facing website or an internal system, we build it around how your business works and keep it easy to extend as you grow.';
export const companyHighlights = [
  { title: 'Built around how you work', text: 'Software shaped around your processes, not a one-size-fits-all template.' },
  { title: 'Design and development together', text: 'Design and full-stack development in one place, from the interface to the database.' },
  { title: 'Easy to extend later', text: 'Code and structure that can be extended as your business changes.' },
];
export function addCompanyHighlights(sections) {
  return sections.map(section => section.type !== 'about' || section.data?.highlights?.length ? section : {
    ...section, data: { ...section.data, highlights: companyHighlights.map(item => ({ ...item })) },
  });
}
export function enrichCompany(sections) {
  return sections.map(section => section.type !== 'about' ? section : {
    ...section, data: { ...section.data, heading: 'Technology built around your business', body: companyBody, points: points.map(point => ({ ...point })) },
  });
}

const additionalTools = [
  ['JavaScript', 'javascript'],
  ['TypeScript', 'typescript'],
  ['HTML', 'html5'],
  ['CSS', 'css'],
  ['React Router', 'reactrouter'],
  ['Three.js', 'threejs'],
  ['Prisma', 'prisma'],
  ['Mongoose', 'mongoose'],
  ['MySQL', 'mysql'],
  ['Vite', 'vite'],
  ['Git', 'git'],
  ['Vitest', 'vitest'],
  ['Playwright', 'playwright'],
  ['Hostinger', 'hostinger'],
  ['Google Search Console', 'searchconsole'],
];

export async function addProjectAndToolContent(conn) {
  let order = Number((await queryOne('SELECT COALESCE(MAX(sort_order), 0) AS n FROM tools', [], conn)).n);
  for (const [label, key] of additionalTools) {
    if (await queryOne('SELECT id FROM tools WHERE label = ? OR logo_key = ? LIMIT 1', [label, key], conn)) continue;
    order += 10;
    await query("INSERT INTO tools (label, logo_key, sort_order, status) VALUES (?, ?, ?, 'published')", [label, key, order], conn);
  }
  for (const story of stories) {
    const project = await queryOne('SELECT id, summary, category FROM projects WHERE slug = ? FOR UPDATE', [story.slug], conn);
    if (!project) continue;
    if (!project.summary || project.summary === story.starterSummary) {
      await query('UPDATE projects SET summary = ? WHERE id = ?', [story.summary, project.id], conn);
    }
    if (story.slug === 'lernede' && project.category === 'Education Platform (Concept)') {
      await query("UPDATE projects SET category = 'Language Learning Platform' WHERE id = ?", [project.id], conn);
    }
    const sections = await query('SELECT heading, sort_order FROM project_sections WHERE project_id = ?', [project.id], conn);
    let rank = Math.max(0, ...sections.map((section) => Number(section.sort_order)));
    for (const [heading, body] of story.sections) {
      if (sections.some((section) => section.heading.trim().toLowerCase() === heading.toLowerCase())) continue;
      rank += 10;
      await query(
        'INSERT INTO project_sections (project_id, heading, body_html, sort_order) VALUES (?,?,?,?)',
        [project.id, heading, sanitizeRichText(`<p>${body}</p>`), rank],
        conn,
      );
    }
    const tags = await query('SELECT tag, sort_order FROM project_tags WHERE project_id = ?', [project.id], conn);
    rank = Math.max(0, ...tags.map((tag) => Number(tag.sort_order)));
    for (const tag of story.tags) {
      if (tags.some((row) => row.tag.toLowerCase() === tag.toLowerCase())) continue;
      rank += 10;
      await query('INSERT INTO project_tags (project_id, tag, sort_order) VALUES (?,?,?)', [project.id, tag, rank], conn);
    }
  }
}
