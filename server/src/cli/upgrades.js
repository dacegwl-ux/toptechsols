// One-time content upgrades for sites that were set up before a content change.
// Each upgrade runs once (recorded in content_upgrades) and only replaces values that still
// hold the ORIGINAL starter text, so anything an admin has already edited is left alone.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { config } from '../config.js';
import { query, queryOne, withTransaction } from '../db.js';
import { sanitizeContent, sanitizeRichText } from '../lib/sanitize.js';
import { cache } from '../lib/cache.js';
import { PUBLIC_VIEW_SOURCES, pageForPublicView } from '../../../shared/routes.js';
import { SOLUTIONS } from '../../../shared/solutionCatalog.js';
import { DEFAULT_THEME } from '../../../shared/contrast.js';
import { upgradeServiceArchitecture } from './service-architecture.js';
import { KEYWORD_MAP_UPGRADE, upgradeKeywordMap } from './keyword-map.js';
import { enrichCompany, addCompanyHighlights, addProjectAndToolContent } from './homepage-content.js';
import { plainCopy } from './plain-copy.js';
import { hideRedundantHomePreview } from './home-preview-cleanup.js';
import { publicationTime } from '../../../shared/publicVisibility.js';
import { upgradeLongArticles } from './long-articles.js';
import { applyHomeCopy, updateServiceSummaries, addProjectScreenshots, removeFirstScreenshots } from './home-copy-and-screenshots.js';

async function loadSeed(file) {
  return import(pathToFileURL(path.join(config.paths.seeds, file)).href);
}

async function loadRebrand() {
  return import(pathToFileURL(path.join(config.paths.seeds, 'rebrand.js')).href);
}

async function updateSetting(conn, key, patch) {
  const row = await queryOne('SELECT value_json FROM settings WHERE setting_key = ?', [key], conn);
  if (!row) return false;
  const value = JSON.parse(row.value_json);
  const next = patch({ ...value });
  if (JSON.stringify(next) === JSON.stringify(value)) return false;
  await query('UPDATE settings SET value_json = ? WHERE setting_key = ?', [JSON.stringify(next), key], conn);
  return true;
}

// Applies `transform(sections, slug)` to a page's draft and its published version (as a new revision).
async function updatePage(conn, slug, transform, note) {
  const page = await queryOne('SELECT * FROM pages WHERE slug = ? FOR UPDATE', [slug], conn);
  if (!page) return false;
  let changed = false;
  const run = (json) => {
    const content = JSON.parse(json);
    const before = JSON.stringify(content.sections);
    const sections = transform(structuredClone(content.sections));
    if (JSON.stringify(sections) === before) return null;
    const { content: clean, errors } = sanitizeContent({ sections });
    if (errors.length) throw new Error(`Upgrade produced invalid content for "${slug}": ${errors.join(' ')}`);
    return JSON.stringify(clean);
  };
  const draft = run(page.draft_json);
  if (draft) {
    await query('UPDATE pages SET draft_json = ? WHERE id = ?', [draft, page.id], conn);
    changed = true;
  }
  if (page.published_revision_id) {
    const rev = await queryOne('SELECT title, content_json FROM content_revisions WHERE id = ?', [page.published_revision_id], conn);
    const published = rev ? run(rev.content_json) : null;
    if (published) {
      const result = await query(
        "INSERT INTO content_revisions (page_id, kind, title, note, content_json) VALUES (?, 'publish', ?, ?, ?)",
        [page.id, rev.title, note, published],
        conn,
      );
      await query('UPDATE pages SET published_revision_id = ?, published_at = COALESCE(published_at, UTC_TIMESTAMP()) WHERE id = ?', [result.insertId, page.id], conn);
      // The draft stays "clean" only if it matches what is now published.
      const current = await queryOne('SELECT draft_json FROM pages WHERE id = ?', [page.id], conn);
      await query('UPDATE pages SET draft_dirty = ? WHERE id = ?', [current.draft_json === published ? 0 : 1, page.id], conn);
      changed = true;
    }
  }
  return changed;
}

async function setMetaIfUnchanged(conn, slug, column, oldValues, value) {
  const placeholders = oldValues.map(() => '?').join(',');
  await query(`UPDATE pages SET ${column} = ? WHERE slug = ? AND ${column} IN (${placeholders})`, [value, slug, ...oldValues], conn);
}

async function createManagedPage(conn,slug,title,sections,description='',live=true) {
  if (await queryOne('SELECT id FROM pages WHERE slug = ?', [slug],conn)) return;
  const {content,errors}=sanitizeContent({sections:sections.map(s=>({...s,visible:s.visible!==false}))});
  if(errors.length) throw new Error(`CMS upgrade ${slug}: ${errors.join('; ')}`);
  const json=JSON.stringify(content);
  const row=await query('INSERT INTO pages (slug,title,is_system,meta_description,draft_json,draft_dirty) VALUES (?,?,1,?,?,?)',[slug,title,description,json,live?0:1],conn);
  if(live){const rev=await query("INSERT INTO content_revisions (page_id,kind,title,note,content_json) VALUES (?,'seed',?,'Managed redesign',?)",[row.insertId,title,json],conn);await query('UPDATE pages SET published_revision_id=?,published_at=UTC_TIMESTAMP() WHERE id=?',[rev.insertId,row.insertId],conn);}
}
const managedGrid=(id,heading,items)=>({id,type:'link_grid',visible:true,data:{eyebrow:'',heading,intro:'',items:items.map(([title,text,icon,url])=>({title,text,icon,url,image:{mediaId:null,alt:''}})),cta:{label:'',url:''},tone:'light'}});
const UPGRADES = [
  {
    name: '2026-11-rebrand-toptechsolutions-team',
    async run(conn) {
      const R = await loadRebrand();
      const { OLD } = R;
      await updateSetting(conn, 'brand', (v) => (v.name === OLD.name ? { ...v, ...R.BRAND } : v));
      await updateSetting(conn, 'seo', (v) => ({
        ...v,
        defaultTitle: v.defaultTitle === OLD.defaultTitle ? R.SEO.defaultTitle : v.defaultTitle,
        titleTemplate: v.titleTemplate === OLD.titleTemplate ? R.SEO.titleTemplate : v.titleTemplate,
      }));
      await updateSetting(conn, 'layout', (v) => (v.footerBlurb === OLD.footerBlurb ? { ...v, footerBlurb: R.FOOTER_BLURB } : v));

      if (!(await queryOne('SELECT id FROM team_members LIMIT 1', [], conn))) {
        for (const [i, m] of R.TEAM_MEMBERS.entries()) {
          await query("INSERT INTO team_members (name, role, sort_order, status) VALUES (?,?,?, 'published')", [m.name, m.role, (i + 1) * 10], conn);
        }
      }

      const rewriteAbout = (s) => {
        if (s.type !== 'about') return s;
        const d = s.data;
        if (d.heading === OLD.aboutHeading) d.heading = R.ABOUT.heading;
        if (d.body === OLD.aboutBody) d.body = R.ABOUT.body;
        if (d.eyebrow === 'About me') d.eyebrow = R.ABOUT.eyebrow;
        if (d.cta?.label === 'More About Me') d.cta.label = R.ABOUT.ctaLabel;
        return s;
      };
      const addTeamAfterAbout = (sections) => {
        if (sections.some((s) => s.type === 'team' || s.id === 'team')) return sections;
        const at = sections.findIndex((s) => s.type === 'about');
        const team = structuredClone(R.TEAM_SECTION);
        if (at === -1) sections.push(team);
        else sections.splice(at + 1, 0, team);
        return sections;
      };
      const note = 'Content upgrade: TopTechSolutions brand and team section';
      await updatePage(conn, 'home', (sections) => addTeamAfterAbout(sections.map(rewriteAbout)), note);
      await updatePage(
        conn,
        'about',
        (sections) =>
          addTeamAfterAbout(
            sections.map((s) => {
              if (s.type === 'page_header' && s.data.heading === OLD.aboutPageHeading) s.data = { ...s.data, ...R.ABOUT_PAGE_HEADER };
              return rewriteAbout(s);
            }),
          ),
        note,
      );

      await setMetaIfUnchanged(conn, 'home', 'meta_title', [OLD.defaultTitle], R.META.home.metaTitle);
      await setMetaIfUnchanged(
        conn,
        'about',
        'meta_description',
        ['About Sikandar Iqbal, a Web Developer & Designer who creates modern, responsive and user-friendly websites for businesses, institutions and brands.'],
        R.META.about.metaDescription,
      );
      await setMetaIfUnchanged(
        conn,
        'services',
        'meta_description',
        ['Website Development, UI/UX Design, E-commerce Solutions and Website Maintenance by Sikandar Iqbal, Web Developer & Designer.'],
        R.META.services.metaDescription,
      );
      await setMetaIfUnchanged(
        conn,
        'portfolio',
        'meta_description',
        ['A selection of recent website projects by Sikandar Iqbal, Web Developer & Designer.'],
        R.META.portfolio.metaDescription,
      );
    },
  },
  {
    // The hero is kept minimal: the before/after demo is switched off (it can be switched back on in
    // Admin → Pages → Home → Hero → "Show the before/after demo").
    name: '2026-11-minimal-hero',
    async run(conn) {
      await updatePage(
        conn,
        'home',
        (sections) =>
          sections.map((s) => {
            if (s.type === 'hero' && s.data.comparison?.enabled) s.data.comparison.enabled = false;
            return s;
          }),
        'Content upgrade: minimal hero (before/after demo hidden)',
      );
    },
  },
  {
    // Worldwide SEO positioning, homepage industries section and footer links to the new hubs.
    // (The 25 industry, guide and hub pages themselves are added by the seed, which inserts any missing page.)
    name: '2026-12-growth-worldwide-seo',
    async run(conn) {
      const G = await import(pathToFileURL(path.join(config.paths.seeds, 'growth.js')).href);
      const R = await loadRebrand();
      const oldHomeDescription = 'I build websites that turn your ideas into a powerful online presence, helping your business connect with customers and grow.';
      await updateSetting(conn, 'seo', (v) => ({
        ...v,
        defaultTitle: [R.SEO.defaultTitle, R.OLD.defaultTitle].includes(v.defaultTitle) ? G.WORLDWIDE_SEO.defaultTitle : v.defaultTitle,
        defaultDescription: v.defaultDescription === oldHomeDescription ? G.WORLDWIDE_SEO.defaultDescription : v.defaultDescription,
      }));
      await setMetaIfUnchanged(conn, 'home', 'meta_title', [R.META.home.metaTitle, R.OLD.defaultTitle], G.WORLDWIDE_SEO.homeMetaTitle);
      await setMetaIfUnchanged(conn, 'home', 'meta_description', [oldHomeDescription], G.WORLDWIDE_SEO.homeMetaDescription);
      await updatePage(
        conn,
        'home',
        (sections) => {
          if (sections.some((s) => s.id === 'industries' || s.type === 'link_grid')) return sections;
          const at = sections.findIndex((s) => s.type === 'services');
          sections.splice(at === -1 ? sections.length : at + 1, 0, structuredClone(G.HOME_INDUSTRIES_SECTION));
          return sections;
        },
        'Content upgrade: industries section',
      );
      for (const [location, label, url] of G.GROWTH_NAV) {
        const exists = await queryOne('SELECT id FROM navigation_items WHERE location = ? AND url = ?', [location, url], conn);
        if (exists) continue;
        const next = await queryOne('SELECT COALESCE(MAX(sort_order), 0) + 10 AS n FROM navigation_items WHERE location = ?', [location], conn);
        await query('INSERT INTO navigation_items (location, label, url, sort_order) VALUES (?,?,?,?)', [location, label, url, Number(next.n)], conn);
      }
    },
  },
  {
    // Empty, unverified rows for Fiverr, Instagram and Facebook so the owner only has to paste the URL
    // (Admin → Navigation & footer → Social links). Nothing is shown publicly until a URL is added and verified.
    name: '2026-12-social-platforms',
    async run(conn) {
      for (const [platform, label] of [
        ['fiverr', 'Fiverr'],
        ['instagram', 'Instagram'],
        ['facebook', 'Facebook'],
      ]) {
        if (await queryOne('SELECT id FROM social_links WHERE platform = ?', [platform], conn)) continue;
        const next = await queryOne('SELECT COALESCE(MAX(sort_order), 0) + 10 AS n FROM social_links', [], conn);
        await query("INSERT INTO social_links (platform, label, url, verified, visible, sort_order) VALUES (?,?,'',0,1,?)", [platform, label, Number(next.n)], conn);
      }
    },
  },
  {
    // "We" tone, full-stack positioning, hero hook and button, and the Static/Dynamic packages section.
    // Text is replaced only where it still has the original starter wording.
    name: '2026-12-we-tone-full-stack-packages',
    async run(conn) {
      const T = await import(pathToFileURL(path.join(config.paths.seeds, 'tone.js')).href);
      const P = await import(pathToFileURL(path.join(config.paths.seeds, 'packages.js')).href);
      const map = new Map(T.TEXT_UPDATES);
      const swap = (value) => {
        if (typeof value === 'string') return map.has(value) ? map.get(value) : value;
        if (Array.isArray(value)) return value.map(swap);
        if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, swap(v)]));
        return value;
      };
      const pages = await query('SELECT slug FROM pages', [], conn);
      for (const { slug } of pages) {
        await updatePage(
          conn,
          slug,
          (sections) => {
            let next = sections.map((s) => ({ ...s, data: swap(s.data) }));
            next = next.map((s) => {
              if (s.type === 'hero' && s.data.primaryCta?.label === T.HERO_CTA.from) s.data.primaryCta.label = T.HERO_CTA.to;
              return s;
            });
            if (slug === 'home' && !next.some((s) => s.type === 'packages')) {
              const at = next.findIndex((s) => s.type === 'services');
              next.splice(at === -1 ? next.length : at + 1, 0, structuredClone(P.HOME_PACKAGES_SECTION));
            }
            return next;
          },
          'Content upgrade: “we” tone, full stack and packages',
        );
      }
      for (const [key, fields] of Object.entries(T.SETTINGS_UPDATES)) {
        await updateSetting(conn, key, (v) => {
          const out = { ...v };
          for (const [field, [from, to]] of Object.entries(fields)) if (out[field] === from) out[field] = to;
          return out;
        });
      }
      const S = T.SERVICE_UPDATE;
      await query('UPDATE services SET title = ? WHERE slug = ? AND title = ?', [S.title[1], S.slug, S.title[0]], conn);
      await query('UPDATE services SET summary = ? WHERE slug = ? AND summary = ?', [S.summary[1], S.slug, S.summary[0]], conn);
      await query('UPDATE team_members SET role = ? WHERE name = ? AND role = ?', [T.TEAM_ROLE.to, T.TEAM_ROLE.name, T.TEAM_ROLE.from], conn);
      await query('UPDATE navigation_items SET label = ? WHERE url = ? AND label = ?', [T.NAV_LABEL.to, T.NAV_LABEL.url, T.NAV_LABEL.from], conn);
      await query('UPDATE faqs SET answer_html = REPLACE(answer_html, ?, ?)', T.FAQ_TEXT, conn);
      await query(
        "UPDATE pages SET meta_description = REPLACE(meta_description, 'Tell me what you need and I’ll get back to you', 'Tell us what you need and we’ll get back to you')",
        [],
        conn,
      );
      for (const [location, label, url] of P.PACKAGES_NAV) {
        if (await queryOne('SELECT id FROM navigation_items WHERE location = ? AND url = ?', [location, url], conn)) continue;
        // In the header, place Packages right after Services.
        const after = await queryOne("SELECT sort_order FROM navigation_items WHERE location = ? AND url = '/services'", [location], conn);
        const order = after
          ? Number(after.sort_order) + 5
          : Number((await queryOne('SELECT COALESCE(MAX(sort_order), 0) + 10 AS n FROM navigation_items WHERE location = ?', [location], conn)).n);
        await query('INSERT INTO navigation_items (location, label, url, sort_order) VALUES (?,?,?,?)', [location, label, url, order], conn);
      }
    },
  },
  {
    // Applies the approved TopTechSolutions HTML layout: images, six services, industries, portfolio,
    // technology stack, blog, dark header and theme colours. Earlier services become drafts (with redirects).
    name: '2026-12-design-layout',
    async run(conn) {
      const D = await loadSeed('design.js');
      const media = {};
      for (const m of D.DESIGN_MEDIA) {
        const row = await queryOne('SELECT id FROM media_assets WHERE title = ? AND deleted_at IS NULL ORDER BY id LIMIT 1', [m.title], conn);
        if (row) media[m.key] = Number(row.id);
      }
      const pic = (key) => ({ mediaId: media[key] ?? null, alt: '' });

      // Theme colours: only when they are still the original defaults.
      await updateSetting(conn, 'theme', (v) => {
        const same = Object.entries(D.DESIGN_THEME.from).every(([k, c]) => String(v[k] || '').toUpperCase() === c);
        return same ? { ...v, ...D.DESIGN_THEME.to } : v;
      });
      await updateSetting(conn, 'brand', (v) => ({ ...v, description: D.DESIGN_SETTINGS.brandDescription }));
      await updateSetting(conn, 'layout', (v) => ({ ...v, footerBlurb: D.DESIGN_SETTINGS.footerBlurb }));
      await updateSetting(conn, 'quoteForm', (v) => ({ ...v, projectTypes: D.DESIGN_SETTINGS.projectTypes }));

      // Services: add the six new services; earlier ones become drafts and redirect.
      for (const [i, sv] of D.DESIGN_SERVICES.entries()) {
        const existing = await queryOne('SELECT id, image_media_id FROM services WHERE slug = ?', [sv.slug], conn);
        if (existing) {
          if (!existing.image_media_id && media[sv.image]) await query('UPDATE services SET image_media_id = ? WHERE id = ?', [media[sv.image], existing.id], conn);
          continue;
        }
        await query(
          "INSERT INTO services (title, slug, icon, image_media_id, image_alt, summary, details_html, sort_order, status) VALUES (?,?,?,?,?,?,?,?, 'published')",
          [sv.title, sv.slug, sv.icon, media[sv.image] ?? null, '', sv.summary, sanitizeRichText(sv.detailsHtml), (i + 1) * 10],
          conn,
        );
      }
      for (const slug of D.OLD_SERVICE_SLUGS)
        await query("UPDATE services SET status = 'draft', sort_order = sort_order + 1000 WHERE slug = ? AND sort_order < 1000", [slug], conn);
      for (const [from, to] of D.SERVICE_REDIRECTS) {
        if (await queryOne('SELECT id FROM redirects WHERE from_path = ?', [from], conn)) continue;
        await query('INSERT INTO redirects (from_path, to_url, status_code, active) VALUES (?,?,301,1)', [from, to], conn);
      }

      // Technology stack.
      for (const [i, [label, key]] of D.DESIGN_TOOLS.entries()) {
        const row = await queryOne('SELECT id FROM tools WHERE logo_key = ? ORDER BY id LIMIT 1', [key], conn);
        if (row) await query("UPDATE tools SET sort_order = ?, status = 'published' WHERE id = ?", [(i + 1) * 10, row.id], conn);
        else await query("INSERT INTO tools (label, logo_key, sort_order, status) VALUES (?,?,?, 'published')", [label, key, (i + 1) * 10], conn);
      }
      await query("UPDATE tools SET status = 'draft', sort_order = sort_order + 1000 WHERE logo_key IN ('vscode', 'figma') AND sort_order < 1000", [], conn);

      // FAQs.
      for (const f of D.DESIGN_FAQS) {
        if (await queryOne('SELECT id FROM faqs WHERE question = ?', [f.question], conn)) continue;
        const n = Number((await queryOne('SELECT COALESCE(MAX(sort_order), 0) + 10 AS n FROM faqs', [], conn)).n);
        await query(
          "INSERT INTO faqs (question, answer_html, icon, sort_order, status) VALUES (?,?,?,?, 'published')",
          [f.question, sanitizeRichText(f.answerHtml), f.icon, n],
          conn,
        );
      }

      // Portfolio: UzEngu, Lernede and Vekzors are featured; other projects stay on the Portfolio page.
      await query('UPDATE projects SET featured = 0', [], conn);
      for (const [i, pr] of D.DESIGN_PROJECTS.entries()) {
        const row = await queryOne('SELECT * FROM projects WHERE slug = ?', [pr.slug], conn);
        if (!row) {
          await query(
            "INSERT INTO projects (name, slug, category, summary, live_url, live_url_verified, cover_media_id, cover_alt, featured, sort_order, status, noindex) VALUES (?,?,?,?,?,?,?,?,1,?, 'published', 1)",
            [pr.name, pr.slug, pr.category, pr.summary, pr.liveUrl, pr.liveUrl ? 1 : 0, media[pr.image] ?? null, '', (i + 1) * 10 - 5],
            conn,
          );
          continue;
        }
        await query(
          `UPDATE projects SET featured = 1, sort_order = ?,
             summary = IF(summary = '', ?, summary),
             cover_media_id = COALESCE(cover_media_id, ?),
             live_url_verified = IF(live_url = '', ?, live_url_verified),
             live_url = IF(live_url = '', ?, live_url)
           WHERE id = ?`,
          [(i + 1) * 10 - 5, pr.summary, media[pr.image] ?? null, pr.liveUrl ? 1 : 0, pr.liveUrl, row.id],
          conn,
        );
      }

      // Navigation.
      await query("DELETE FROM navigation_items WHERE location IN ('header', 'footer_services')", [], conn);
      for (const [i, [label, url]] of D.DESIGN_NAV.header.entries()) {
        await query("INSERT INTO navigation_items (location, label, url, sort_order) VALUES ('header',?,?,?)", [label, url, (i + 1) * 10], conn);
      }
      for (const [i, [label, url]] of D.DESIGN_NAV.footer_services.entries()) {
        await query("INSERT INTO navigation_items (location, label, url, sort_order) VALUES ('footer_services',?,?,?)", [label, url, (i + 1) * 10], conn);
      }
      for (const [label, url] of D.DESIGN_NAV.footer_quick_add) {
        if (await queryOne("SELECT id FROM navigation_items WHERE location = 'footer_quick' AND url = ?", [url], conn)) continue;
        const n = Number((await queryOne("SELECT COALESCE(MAX(sort_order), 0) + 10 AS n FROM navigation_items WHERE location = 'footer_quick'", [], conn)).n);
        await query("INSERT INTO navigation_items (location, label, url, sort_order) VALUES ('footer_quick',?,?,?)", [label, url, n], conn);
      }

      // Every page: picture steps in "process" sections and the handshake image in call-to-action banners.
      const process = D.DESIGN_PROCESS(media);
      const pages = await query('SELECT slug FROM pages', [], conn);
      for (const { slug } of pages) {
        await updatePage(
          conn,
          slug,
          (sections) => {
            let next = sections.map((sec) => {
              if (sec.type === 'process') return { ...sec, data: { ...sec.data, steps: process.steps } };
              if (sec.type === 'cta_banner' && !sec.data.image?.mediaId && media.d_cta) return { ...sec, data: { ...sec.data, image: pic('d_cta') } };
              if (sec.type === 'about' && !sec.data.image?.mediaId && media.d_team) return { ...sec, data: { ...sec.data, image: pic('d_team'), imageStyle: 'wide' } };
              if (sec.type === 'link_grid' && slug === 'industries') {
                const items = sec.data.items.map((it) => {
                  const match = D.DESIGN_INDUSTRIES.find((d) => d.url === it.url);
                  return match && !it.image?.mediaId ? { ...it, image: pic(match.image) } : it;
                });
                for (const d of [...D.DESIGN_INDUSTRIES].reverse()) {
                  if (!items.some((it) => it.url === d.url)) items.unshift({ icon: d.icon, title: d.title, text: d.text, url: d.url, image: pic(d.image) });
                }
                return { ...sec, data: { ...sec.data, items } };
              }
              return sec;
            });
            if (slug !== 'home') return next;

            const byType = (type) => next.find((sec) => sec.type === type);
            const set = (sec, patch) => sec && Object.assign(sec.data, patch);
            const hero = byType('hero');
            if (hero) {
              set(hero, { ...D.DESIGN_HERO, image: pic('d_hero'), imageMode: 'illustration', secondaryCta: { label: 'View Portfolio', url: '/portfolio' } });
              hero.data.comparison = { ...hero.data.comparison, enabled: false };
            }
            set(byType('services'), { eyebrow: 'What we do', heading: 'Our Services', tone: 'light' });
            const industries = next.find((sec) => sec.id === 'industries');
            set(industries, {
              eyebrow: 'Industries',
              heading: 'Industries We Serve',
              intro: 'Purpose-built solutions for diverse business needs.',
              items: D.DESIGN_INDUSTRIES.map((d) => ({ icon: d.icon, title: d.title, text: d.text, url: d.url, image: pic(d.image) })),
              cta: { label: 'View all industries', url: '/industries' },
              tone: 'dark',
            });
            set(byType('projects'), {
              eyebrow: 'Portfolio',
              heading: 'Our Recent Projects',
              intro: 'Explore our projects and concepts.',
              mode: 'featured',
              cta: { label: 'View all projects', url: '/portfolio' },
              tone: 'light',
            });
            set(byType('tools'), { heading: 'Our Technology Stack', intro: 'Modern tools for reliable software.', tone: 'alt' });
            set(byType('process'), { eyebrow: process.eyebrow, heading: process.heading, intro: '' });
            set(byType('about'), { ...D.DESIGN_ABOUT, points: [], image: pic('d_team'), imageStyle: 'wide', tone: 'alt', cta: { label: 'More About Us', url: '/about' } });
            set(byType('faq'), { tone: 'alt' });
            for (const type of ['capabilities', 'differentiators', 'team']) {
              const sec = byType(type);
              if (sec) sec.visible = false;
            }
            if (!next.some((sec) => sec.id === 'blog')) next.push(structuredClone(D.HOME_BLOG_SECTION(media)));
            if (!byType('cta_banner')) next.push({ id: 'cta', type: 'cta_banner', visible: true, data: D.designCta(media) });

            // Order as in the approved layout; anything else keeps its relative position at the end.
            const order = [
              'hero',
              'capabilities',
              'services',
              'packages',
              'industries',
              'projects',
              'portfolio',
              'tools',
              'process',
              'about',
              'why',
              'team',
              'blog',
              'quote',
              'faq',
              'cta',
            ];
            const rank = (sec) => {
              const i = order.indexOf(sec.id);
              return i === -1 ? order.length - 1.5 : i;
            };
            next = next
              .map((sec, i) => ({ sec, i }))
              .sort((a, b) => rank(a.sec) - rank(b.sec) || a.i - b.i)
              .map(({ sec }) => sec);
            return next;
          },
          'Content upgrade: approved TopTechSolutions layout',
        );
      }
    },
  },
  {
    // Arctic Cyan colours and professional page titles (no "Blog / BLOG / Blog" repetition).
    name: '2026-12-arctic-cyan-titles',
    async run(conn) {
      const D = await loadSeed('design.js');
      const previous = { navy: '#06254B', blue: '#0089B8', blueStrong: '#00739F', ice: '#EDF5FC' };
      await updateSetting(conn, 'theme', (v) => {
        const same = Object.entries(previous).every(([k, c]) => String(v[k] || '').toUpperCase() === c);
        return same ? { ...v, ...D.DESIGN_THEME.to } : v;
      });
      for (const [slug, t] of Object.entries(D.PAGE_TITLES)) {
        await updatePage(
          conn,
          slug,
          (sections) =>
            sections.map((sec) => {
              if (sec.type !== 'page_header' || !t.from.includes(sec.data.heading)) return sec;
              return { ...sec, data: { ...sec.data, eyebrow: '', heading: t.heading, intro: t.intro ?? sec.data.intro } };
            }),
          'Content upgrade: professional page titles',
        );
      }
    },
  },
  {
    // Free website audit + free consultation, searchable blog with categories, new guides and digital marketing.
    name: '2026-12-leads-audit-marketing',
    async run(conn) {
      const L = await loadSeed('leads.js');
      for (const [slug, category] of Object.entries(L.ARTICLE_CATEGORIES)) {
        await query("UPDATE pages SET category = ? WHERE slug = ? AND category = ''", [category, slug], conn);
      }

      // Digital marketing services, listed after the existing ones.
      let order = Number((await queryOne("SELECT COALESCE(MAX(sort_order), 0) AS n FROM services WHERE status = 'published'", [], conn)).n);
      for (const sv of L.MARKETING_SERVICES) {
        if (await queryOne('SELECT id FROM services WHERE slug = ?', [sv.slug], conn)) continue;
        order += 10;
        await query(
          "INSERT INTO services (title, slug, icon, summary, details_html, sort_order, status) VALUES (?,?,?,?,?,?, 'published')",
          [sv.title, sv.slug, sv.icon, sv.summary, sanitizeRichText(sv.detailsHtml), order],
          conn,
        );
      }

      await updateSetting(conn, 'quoteForm', (v) => {
        const extra = 'Digital marketing (ads, reels, social media)';
        if (v.projectTypes.includes(extra)) return v;
        const at = v.projectTypes.indexOf('Other');
        const projectTypes = [...v.projectTypes];
        projectTypes.splice(at === -1 ? projectTypes.length : at, 0, extra);
        return { ...v, projectTypes };
      });
      await updateSetting(conn, 'layout', (v) =>
        v.headerCtaLabel === 'Get a Quote' && ['/#quote', '/contact'].includes(v.headerCtaUrl)
          ? { ...v, headerCtaLabel: 'Free Consultation', headerCtaUrl: '/free-consultation' }
          : v,
      );

      for (const [location, label, url] of L.LEAD_NAV) {
        if (await queryOne('SELECT id FROM navigation_items WHERE location = ? AND url = ?', [location, url], conn)) continue;
        const n = Number((await queryOne('SELECT COALESCE(MAX(sort_order), 0) + 10 AS n FROM navigation_items WHERE location = ?', [location], conn)).n);
        await query('INSERT INTO navigation_items (location, label, url, sort_order) VALUES (?,?,?,?)', [location, label, url, n], conn);
      }

      const pages = await query('SELECT slug FROM pages', [], conn);
      for (const { slug } of pages) {
        await updatePage(
          conn,
          slug,
          (sections) => {
            const next = sections.map((sec) => {
              if (sec.type === 'packages' && !(sec.data.items ?? []).some((it) => it.group === 'marketing')) {
                return { ...sec, data: { ...sec.data, ...L.MARKETING_PACKAGES_TEXT, items: [...(sec.data.items ?? []), ...structuredClone(L.MARKETING_PACKAGES)] } };
              }
              if (sec.type === 'hero' && sec.data.primaryCta?.label === 'Consult Free Before Failure') {
                return { ...sec, data: { ...sec.data, primaryCta: { ...sec.data.primaryCta, url: '/free-consultation' } } };
              }
              if (slug === 'blog' && sec.id === 'articles' && sec.type === 'link_grid') return structuredClone(L.BLOG_LIST_SECTION('Latest Articles & Guides'));
              if (slug === 'guides' && sec.id === 'guides' && sec.type === 'link_grid') return { ...structuredClone(L.BLOG_LIST_SECTION('')), id: 'guides' };
              if (slug === 'home' && sec.id === 'blog' && sec.type === 'link_grid') return structuredClone(L.HOME_GUIDES_SECTION);
              return sec;
            });
            if (slug === 'home' && !next.some((sec) => sec.type === 'lead_choices')) {
              const at = next.findIndex((sec) => sec.type === 'services');
              next.splice(at === -1 ? 1 : at + 1, 0, structuredClone(L.HOME_LEAD_CHOICES));
            }
            return next;
          },
          'Content upgrade: free audit, free consultation, guides and digital marketing',
        );
      }
    },
  },
  {
    name:'2026-12-managed-redesign-and-blog-schedule-v1',
    async run(conn) {
      for(const [slug,source] of Object.entries(PUBLIC_VIEW_SOURCES)) {
        const row=await queryOne('SELECT p.published_revision_id,p.draft_json,r.content_json FROM pages p LEFT JOIN content_revisions r ON r.id=p.published_revision_id WHERE p.slug=?',[source],conn);
        if(!row) continue;
        const view=pageForPublicView({sections:JSON.parse(row.content_json || row.draft_json).sections},`/${slug}`);
        await createManagedPage(conn,slug,view.title,view.sections,view.metaDescription,Boolean(row.published_revision_id));
      }
      const solutionsPage=await queryOne("SELECT published_revision_id FROM pages WHERE slug='solutions'",[],conn);
      for(const s of SOLUTIONS) await createManagedPage(conn,`solution-${s.slug}`,s.title,[
        {id:'header',type:'page_header',data:{eyebrow:'Digital solutions',heading:s.title,intro:s.summary}},
        {id:'features',type:'rich_text',data:{heading:'What we can deliver',html:`<ul>${s.items.map(x=>`<li>${x}</li>`).join('')}</ul>`}},
        {id:'cta',type:'cta_banner',data:{heading:'Discuss your requirements',text:'Tell us about your project.',cta:{label:'Book a Free Consultation',url:'/free-consultation'}}}
      ],s.summary,Boolean(solutionsPage?.published_revision_id));
      // New destinations only; existing hidden links are never recreated or re-enabled.
      if(!(await queryOne("SELECT id FROM navigation_items WHERE location='header' AND url='/solutions'",[],conn))) {
        const services=await queryOne("SELECT sort_order FROM navigation_items WHERE location='header' AND url='/services' ORDER BY id LIMIT 1",[],conn);
        const order=services?.sort_order ?? 20;
        await query("UPDATE navigation_items SET sort_order=sort_order+1 WHERE location='header' AND sort_order>=?",[order],conn);
        await query("INSERT INTO navigation_items(location,label,url,sort_order,visible) VALUES ('header','Solutions','/solutions',?,1)",[order],conn);
      }
      await updateSetting(conn,'theme',v=> {
        const legacy=['#0f4c5c','#0b1f3a'].includes(String(v.navy).toLowerCase()) && ['#118aa3','#1684e8'].includes(String(v.blue).toLowerCase());
        return legacy ? {...v,...DEFAULT_THEME} : {...DEFAULT_THEME,...v};
      });
      const starterHeroIds=new Set((await query("SELECT id FROM media_assets WHERE title IN ('Web development illustration','hero — developer at coding screens')",[],conn)).map(m=>Number(m.id)));
      await updatePage(conn,'home',sections=>{
        const out=sections.map(sec=>{
          if(sec.type==='hero') {
            // Preserve custom copy; adopt the already-approved redesigned headline for known starter content.
            if(['Your Business. Your Vision.','We build scalable software solutions'].includes(sec.data.titleLine)) sec.data={...sec.data,eyebrow:'Your full-stack technology partner',titleLine:'Complex Challenges.',titleAccent:'Intelligent Digital Solutions.',paragraph:'We build scalable websites, custom software, mobile applications and AI-powered systems that help businesses operate smarter and grow faster.',primaryCta:{label:'Book a Free Consultation',url:'/free-consultation'},secondaryCta:{label:'Free Website Audit',url:'/free-website-audit'}};
          }
          if(sec.type==='hero' && starterHeroIds.has(Number(sec.data.image?.mediaId))) sec.data.image={mediaId:null,alt:''};
          if(sec.type==='services') return {...sec,type:'solution_grid'};
          return sec;
        });
        const at=out.findIndex(s=>s.type==='solution_grid');
        if(!out.some(s=>s.id==='business-challenges')) out.splice(at<0?1:at,0,managedGrid('business-challenges','What’s holding your business back?',[
          ['My website is not generating customers','Improve your customer journey.','monitor-code','/services'],['My business is not ranking on Google','Find technical and content opportunities.','search','/free-website-audit'],['My website is slow and outdated','Identify performance issues.','rocket','/free-website-audit'],['My processes are inefficient','Connect systems and reduce repetitive work.','wrench','/custom-solutions'],['I need customized business software','Build a system around your requirements.','layers','/custom-solutions'],['I want to use AI in my business','Explore practical automation.','sparkles','/solutions/ai-automation']
        ]));
        if(!out.some(s=>s.id==='custom-systems-preview')) out.splice(Math.max(1,out.findIndex(s=>s.type==='solution_grid')+1),0,managedGrid('custom-systems-preview','Built around your business.',[['Customized systems','Software designed around your workflows.','layers','/custom-solutions']]));
        return out;
      },'Make redesigned homepage previews editable');
      // The first existing article remains live; all other existing published articles are queued.
      // Unpublished drafts, revisions, categories, and editor changes are never deleted.
      const rows=await query("SELECT id,published_at FROM pages WHERE category<>'' AND published_revision_id IS NOT NULL AND slug<>'home' ORDER BY COALESCE(published_at,created_at),id FOR UPDATE",[],conn);
      const now=new Date();
      for(const [i,row] of rows.entries()) await query('UPDATE pages SET published_at=? WHERE id=?',[i===0 && row.published_at && new Date(row.published_at)<=now ? row.published_at : publicationTime(now,i,2),row.id],conn);
    }
  },
  {
    name: '2026-12-distinct-header-solutions-services-v1',
    async run(conn) {
      // Repair only the duplicate legacy label. Do not change URL, order, or visibility.
      const solutions = await queryOne("SELECT id FROM navigation_items WHERE location='header' AND url='/solutions' AND LOWER(TRIM(label))='solutions' LIMIT 1", [], conn);
      if (solutions) await query("UPDATE navigation_items SET label='Services' WHERE location='header' AND url='/services' AND LOWER(TRIM(label))='solutions'", [], conn);
    },
  },
  { name: '2026-12-canonical-service-architecture-v1', run: upgradeServiceArchitecture },
  { name: KEYWORD_MAP_UPGRADE, run: upgradeKeywordMap },
  {
    name: '2026-12-hide-redundant-custom-systems-preview-v1',
    async run(conn) {
      await updatePage(conn, 'home', hideRedundantHomePreview, 'Hide redundant starter customized systems preview');
    },
  },
  {
    name: '2026-12-homepage-highlights-and-project-stories-v1',
    async run(conn) {
      await updatePage(conn, 'home', enrichCompany, 'Add business examples to the company section');
      await addProjectAndToolContent(conn);
    },
  },
  { name: '2026-12-homepage-about-positioning-v2', async run(conn) { await updatePage(conn, 'home', enrichCompany, 'Refresh About Us positioning and benefits'); } },
  { name: '2026-12-homepage-about-highlights-v1', async run(conn) { await updatePage(conn, 'home', addCompanyHighlights, 'Add About Us highlights beside the team photo'); } },
  { name: '2026-12-homepage-plain-copy-v1', async run(conn) { await updatePage(conn, 'home', plainCopy, 'Plain-language homepage copy'); } },
  {
    name: '2026-12-home-hero-website-copy-v1',
    async run(conn) {
      await updatePage(conn, 'home', (sections) => sections.map((section) => section.type !== 'hero' ? section : {
        ...section,
        data: {
          ...section.data,
          eyebrow: 'Still Don’t Have a Website?',
          titleLine: 'Give Your Next Customer',
          titleAccent: 'a Reason to Choose You.',
          paragraph: 'Turn “Do you have a website?” into “Here’s our link.” Showcase your products, services, and work in one professional place, making it easy for customers to trust you and get in touch.',
          primaryCta: { ...section.data?.primaryCta, label: 'Get My Website Quote', url: section.data?.primaryCta?.url || '/#quote' },
          secondaryCta: { ...section.data?.secondaryCta, label: 'See What We Can Build', url: section.data?.secondaryCta?.url || '/portfolio' },
          note: 'Tell us about your business. Get a clear plan, timeline, and price before you commit.',
        },
      }), 'Update hero copy for businesses without a website');
    },
  },
  {
    name: '2026-12-hero-build-link-services-v1',
    async run(conn) {
      await updatePage(conn, 'home', (sections) => sections.map((section) => (
        section.type === 'hero' && section.data?.secondaryCta?.label === 'See What We Can Build'
          ? { ...section, data: { ...section.data, secondaryCta: { ...section.data.secondaryCta, url: '/services' } } }
          : section
      )), 'Point “See What We Can Build” to services');
    },
  },
  {
    name: '2026-12-hero-first-choice-2027-v1',
    async run(conn) {
      await updatePage(conn, 'home', (sections) => sections.map((section) => section.type !== 'hero' ? section : {
        ...section,
        data: {
          ...section.data,
          titleLine: 'Your Next Customer / Is Looking Online.',
          titleAccent: 'Be Their First Choice in 2027.',
          paragraph: 'Build a stronger digital presence with professional websites, targeted digital marketing, custom software, and AI automation. We create solutions around your business goals to help you reach customers, improve operations, and support growth. Discuss your project with us for a tailored plan and quote.',
        },
      }), 'Hero headline: first choice in 2027');
    },
  },
  {
    name: '2026-12-home-guides-four-v1',
    async run(conn) {
      await updatePage(conn, 'home', (sections) => sections.map((section) => (
        section.type === 'article_list' && section.data?.limit === '3' && section.data?.showSearch === false
          ? { ...section, data: { ...section.data, limit: '4' } }
          : section
      )), 'Show four latest guides in one row');
    },
  },
  {
    name: '2026-12-home-recent-projects-heading-v1',
    async run(conn) {
      await updatePage(conn, 'home', (sections) => sections.map((section) => (
        section.type === 'projects' && section.data?.heading === 'Our Portfolio'
          ? { ...section, data: { ...section.data, heading: 'Our Recent Projects' } }
          : section
      )), 'Rename the homepage portfolio heading to Our Recent Projects');
    },
  },
  {
    name: '2026-12-home-cinematic-hero-v1',
    async run(conn) {
      await updatePage(conn, 'home', (sections) => sections.map((section) => {
        if (section.type === 'hero') return {
          ...section,
          data: {
            ...section.data,
            eyebrow: 'Global Technology & Digital Solutions',
            titleLine: 'Your Challenge. / Our Technology. / Your Success.',
            titleAccent: 'Our Technology.',
            paragraph: 'Tell us what’s holding your business back. We’ll work through the problem with you and build the website or software that solves it.',
            primaryCta: { label: 'Get a Free Consultation', url: section.data?.primaryCta?.url || '/free-consultation' },
            secondaryCta: { label: 'Explore Our Services', url: '/services' },
            note: '',
          },
        };
        // The hero shows these four as trust points.
        if (section.type === 'capabilities') return {
          ...section,
          visible: true, // must be published for the hero to read it; the homepage never shows it as its own band
          data: {
            ...section.data,
            items: [
              { icon: 'code', title: 'Custom Software Development', text: '' },
              { icon: 'sparkles', title: 'AI & Business Automation', text: '' },
              { icon: 'rocket', title: 'Digital Growth Solutions', text: '' },
              { icon: 'headset', title: 'Dedicated Technical Support', text: '' },
            ],
          },
        };
        return section;
      }), 'Cinematic hero: new headline, intro, buttons and trust points');
    },
  },
  {
    // Owner request: stop showing these four tools. They are set to draft, so they can be re-published in the admin.
    name: '2026-12-hide-four-tools-v1',
    async run(conn) {
      await query("UPDATE tools SET status='draft' WHERE logo_key IN ('vitest','playwright','postgresql','mongoose') OR LOWER(label) IN ('vitest','playwright','postgresql','mongoose')", [], conn);
    },
  },
  {
    // Fill the Vekzors project description where the admin left it empty (wording follows the live site).
    name: '2026-12-vekzors-summary-v1',
    async run(conn) {
      await query(
        "UPDATE projects SET summary = ? WHERE (slug LIKE 'vekzor%' OR name LIKE 'Vekzor%') AND (summary IS NULL OR TRIM(summary) = '')",
        ['A factory-direct website for a custom sportswear manufacturer in Sialkot, Pakistan. Buyers browse the catalogue of T-shirts, tanks, polos, tracksuits and teamwear, and send custom-order and quote requests straight to the factory, including over WhatsApp.'],
        conn,
      );
    },
  },
  {
    // Technology page: drop the closing "Ready to get started?" bar (the footer and header already
    // carry the enquiry actions) and keep the database chips in line with the published tools.
    name: '2026-12-technology-page-tidy-v1',
    async run(conn) {
      await updatePage(conn, 'technology', (sections) => sections
        .filter((s) => !(s.type === 'cta_banner' && /ready to get started/i.test(s.data?.heading || '')))
        .map((s) => (s.type !== 'architecture_diagram' ? s : { ...s, data: { ...s.data, items: (s.data.items || []).map((it) => (
          /data/i.test(it.title || '') ? { ...it, technology: String(it.technology || '').replace(/\s*·\s*PostgreSQL/i, '').replace(/PostgreSQL\s*·\s*/i, '') + (/mysql/i.test(it.technology || '') ? '' : ' · MySQL') } : it)) } })),
      'Technology page tidy');
    },
  },
  {
    // The architecture section now shows this website as a real example; the intro says so.
    name: '2026-12-technology-real-example-v1',
    async run(conn) {
      await updatePage(conn, 'technology', (sections) => sections.map((s) => (
        s.type === 'architecture_diagram' && /illustrative architecture/i.test(s.data?.intro || '')
          ? { ...s, data: { ...s.data, intro: 'A real example: how this website is built and what happens when you open one of its pages. For your project, we choose the stack that fits it.' } }
          : s)), 'Architecture intro: real example');
    },
  },
  {
    // The architecture section now uses a fictional demo site (a dental clinic) with an interactive route map.
    name: '2026-12-technology-demo-example-v1',
    async run(conn) {
      await updatePage(conn, 'technology', (sections) => sections.map((s) => (
        s.type === 'architecture_diagram' && /illustrative architecture|^a real example/i.test(s.data?.intro || '')
          ? { ...s, data: { ...s.data, intro: 'A demo project: a booking website for a fictional dental clinic and the stack behind it. Pick an action to see the route each request takes. For your project, we choose the stack that fits.' } }
          : s)), 'Architecture intro: demo project');
    },
  },
  {
    // Headings get their own typeface (Schibsted Grotesk) instead of Inter; only when the
    // heading font is still the starter Inter, so an admin's own choice is kept.
    name: '2026-12-heading-font-schibsted-v1',
    async run(conn) {
      await updateSetting(conn, 'theme', (theme) => (theme.headingFont === 'inter' ? { ...theme, headingFont: 'schibsted' } : theme));
    },
  },
  {
    // Owner request: a description of at least two lines under each homepage heading and card,
    // and 3-4 screenshots from each portfolio website. Only starter text is replaced.
    name: '2026-12-home-copy-and-project-screenshots-v1',
    async run(conn) {
      await updatePage(conn, 'home', applyHomeCopy, 'Homepage descriptions');
      await updateServiceSummaries(conn);
      await addProjectScreenshots(conn);
    },
  },
  {
    // The owner's own website screenshots replace the first set; they also play as the slideshow
    // on the homepage project cards.
    name: '2026-12-owner-project-screenshots-v1',
    async run(conn) {
      await removeFirstScreenshots(conn);
      await addProjectScreenshots(conn);
    },
  },  {
    // The 3D launch hero: its own headline, intro and buttons become the homepage hero copy
    // (still editable in Admin → Pages → Home → Hero).
    name: '2026-12-launch-hero-copy-v1',
    async run(conn) {
      await updatePage(
        conn,
        'home',
        (sections) =>
          sections.map((s) =>
            s.type !== 'hero'
              ? s
              : {
                  ...s,
                  data: {
                    ...s.data,
                    eyebrow: 'Development & marketing',
                    titleLine: 'Get online. / Get noticed.',
                    titleAccent: 'Get noticed.',
                    paragraph: 'We build custom websites and web apps, then help customers find you through search and social media.',
                    primaryCta: { label: 'Free consultation', url: '/free-consultation' },
                    secondaryCta: { label: 'View our work', url: '/portfolio' },
                  },
                },
          ),
        'Launch hero copy',
      );
    },
  },
  {
    // Who Are We page (mission statement, then both team members side by side) replaces Home in
    // the header menu; the logo already links to the homepage.
    name: '2026-12-who-we-are-page-v1',
    async run(conn) {
      await createManagedPage(conn, 'who-we-are', 'Who Are We', [
        {
          id: 'mission',
          type: 'mission',
          data: {
            eyebrow: 'Our mission',
            heading: 'Who Are We',
            statement:
              'Our mission is to build software that fits your business, not the other way round.\n\nWe have expertise in both traditional programming and modern AI-assisted development (vibe coding). A solid understanding of programming fundamentals lets us use AI tools to work faster while we still review, test and fully understand every line of code we deliver. That combination is how we develop fully customized solutions built around each client\u2019s business requirements.',
            points: [
              { icon: 'code', title: 'Traditional programming', text: 'Well-structured code built on a solid understanding of programming fundamentals.' },
              { icon: 'sparkles', title: 'AI-assisted development', text: 'Modern AI tools (vibe coding) to prototype and deliver faster, always reviewed by developers who understand the code.' },
              { icon: 'layers', title: 'Fully customized solutions', text: 'Every website, web app and system is planned around your business requirements, not a template.' },
            ],
            badges: true,
          },
        },
        { id: 'team', type: 'team', data: { eyebrow: '', heading: 'Meet the Team', intro: 'The people behind TopTechSolutions: who they are, what they specialise in and what they take care of on your project.', layout: 'profiles' } },
        { id: 'cta', type: 'cta_banner', data: { heading: 'Let\u2019s Discuss Your Project', text: 'Tell us what you need and we\u2019ll get back to you with a tailored proposal.', cta: { label: 'Contact Us', url: '/contact' }, image: { mediaId: null, alt: '' } } },
      ], 'Who are TopTechSolutions? Our mission, our approach to traditional and AI-assisted development, and the team behind your project.');
      const home = await queryOne("SELECT id FROM navigation_items WHERE location = 'header' AND url = '/' AND label = 'Home'", [], conn);
      if (home) await query("UPDATE navigation_items SET label = 'Who Are We', url = '/who-we-are' WHERE id = ?", [home.id], conn);
    },
  },
  {
    // The WhatsApp number for the floating chat button, footer, contact page and service picker.
    name: '2026-12-whatsapp-number-v1',
    async run(conn) {
      await updateSetting(conn, 'contact', (v) => (v?.whatsapp ? v : { ...v, whatsapp: '+92 303 4764656' }));
    },
  },
  {
    // Short, FAQ-like articles become long-form guides with images (only while still short).
    name: '2026-12-long-form-articles-v1',
    async run(conn) {
      await upgradeLongArticles(conn, updatePage);
    },
  },
  {
    // One typeface for the whole site: body text moves from Inter to Schibsted Grotesk (still changeable in Settings).
    name: '2026-12-body-font-schibsted-v1',
    async run(conn) {
      await updateSetting(conn, 'theme', (theme) => (!theme?.bodyFont || theme.bodyFont === 'inter' ? { ...theme, bodyFont: 'schibsted' } : theme));
    },
  },
  {
    // Team credentials (education and experience) and a fuller Who Are We statement. The three
    // approach cards in the page header give way to the team's credentials (only if unedited).
    name: '2026-12-team-credentials-v1',
    async run(conn) {
      const creds = [
        ['Sikandar%', 'BSCS', '10+ years'],
        ['%Jamshaid%', 'M.Phil, MBA (IT), M(IT)', '15+ years'],
      ];
      for (const [name, education, experience] of creds) {
        await query("UPDATE team_members SET education = ? WHERE name LIKE ? AND (education IS NULL OR education = '')", [education, name], conn);
        await query("UPDATE team_members SET experience = ? WHERE name LIKE ? AND (experience IS NULL OR experience = '')", [experience, name], conn);
      }
      const OLD_END = 'That combination is how we develop fully customized solutions built around each client\u2019s business requirements.';
      const MORE =
        '\n\nFrom the first conversation to launch, you work directly with the people who build your project. We start by understanding how your business runs, what is slowing it down and what your customers need, then plan a website, web app or automation around those answers.' +
        '\n\nBetween us we bring more than 25 years of combined experience across software development, business and information technology. We keep communication clear, share progress as the work moves forward, and can support you after launch with updates and improvements as your business grows.';
      await updatePage(
        conn,
        'who-we-are',
        (sections) =>
          sections.map((s) => {
            if (s.type !== 'mission') return s;
            const d = { ...s.data };
            if (typeof d.statement === 'string' && d.statement.trim().endsWith(OLD_END)) d.statement = d.statement.trim() + MORE;
            if ((d.points || []).length === 3 && d.points[0]?.title === 'Traditional programming') d.points = [];
            return { ...s, data: d };
          }),
        'Who Are We: fuller statement, team credentials',
      );
    },
  },
  {
    // A reassuring, prominent message under "Get a Free Quote" (only if none is set).
    name: '2026-12-contact-reassurance-v1',
    async run(conn) {
      const NOTE = 'No need to worry. Whether your website is outdated, slow, or not bringing in customers and sales, tell us what\u2019s going on. We\u2019ll look at the problem with you and recommend the right way to fix it.';
      await updatePage(conn, 'contact', (sections) => sections.map((s) => (s.type === 'page_header' && !s.data?.note ? { ...s, data: { ...s.data, note: NOTE } } : s)), 'Contact: reassurance message');
    },
  },
  {
    // One page for all services: /solutions. The old /services listing redirects there (301),
    // menu items and in-page links follow; individual /services/<slug> pages are unchanged.
    name: '2026-12-merge-services-into-solutions-v1',
    async run(conn) {
      if (!(await queryOne("SELECT id FROM redirects WHERE from_path = '/services'", [], conn))) {
        await query("INSERT INTO redirects (from_path, to_url, status_code, active) VALUES ('/services', '/solutions', 301, 1)", [], conn);
      }
      for (const { location } of await query("SELECT DISTINCT location FROM navigation_items WHERE url = '/services'", [], conn)) {
        const hasSolutions = await queryOne("SELECT id FROM navigation_items WHERE location = ? AND url = '/solutions'", [location], conn);
        if (hasSolutions) await query("DELETE FROM navigation_items WHERE location = ? AND url = '/services'", [location], conn);
        else await query("UPDATE navigation_items SET url = '/solutions' WHERE location = ? AND url = '/services'", [location], conn);
      }
      for (const { slug } of await query('SELECT slug FROM pages', [], conn)) {
        await updatePage(conn, slug, (sections) => JSON.parse(JSON.stringify(sections).replaceAll('"/services"', '"/solutions"')), 'Links: /services → /solutions');
      }
    },
  },
];

export async function runUpgrades({ log = console.log } = {}) {
  let applied = 0;
  for (const upgrade of UPGRADES) {
    if (await queryOne('SELECT name FROM content_upgrades WHERE name = ?', [upgrade.name])) continue;
    await withTransaction(async (conn) => {
      await upgrade.run(conn);
      await query('INSERT INTO content_upgrades (name) VALUES (?)', [upgrade.name], conn);
      await query(
        "INSERT INTO audit_events (actor_id, actor_email, action, resource_type, resource_id) VALUES (NULL, 'system', 'content.upgrade', 'site', ?)",
        [upgrade.name],
        conn,
      );
    });
    log(`Applied content upgrade ${upgrade.name}`);
    applied += 1;
  }
  if (applied) cache.invalidate();
  return applied;
}
