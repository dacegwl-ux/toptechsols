import { KeywordManager } from '../components/KeywordManager.jsx';
import { Link } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Badge, Card, ErrorNote, PageTitle, Spinner, useLoad } from '../ui.jsx';
import { CollectionManager } from '../components/CollectionManager.jsx';
import { SettingsForm } from './Collections.jsx';

const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

// Approximate search-result preview. Search engines decide what they display.
export function SnippetPreview({ baseUrl = '', path, title, description, noindex }) {
  const host = baseUrl.replace(/^https?:\/\//, '') || 'your-domain';
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-line bg-white p-3">
      <p className="truncate text-xs text-[#3c4043]">
        {host}
        {path === '/' ? '' : path.replace(/\//g, ' › ')}
      </p>
      <p className="mt-0.5 text-[1.05rem] leading-snug text-[#1a0dab]">{clip(title || 'Untitled page', 62)}</p>
      <p className="mt-0.5 text-sm leading-snug text-[#3c4043]">
        {description ? clip(description, 158) : <em className="text-slate">No meta description — the site default or page text will be used.</em>}
      </p>
      {noindex ? <p className="mt-1 text-xs font-semibold text-warning">noindex: this page is hidden from search engines.</p> : null}
    </div>
  );
}

export function SeoPage() {
  const auth = useAuth();
  const { loading, data, error, reload } = useLoad(() => api.get('/seo/overview'));
  const resolveTitle = (e) => {
    if (e.metaTitle) return e.metaTitle;
    if (e.path === '/') return data.defaultTitle || e.name;
    return data.titleTemplate?.includes('%s') ? data.titleTemplate.replace('%s', e.name) : e.name;
  };
  const editLink = (e) => (e.type === 'page' ? `/admin/pages/${e.id}` : e.type === 'project' ? `/admin/projects/${e.id}` : '/admin/services');

  return (
    <>
      <PageTitle
        title="SEO"
        description="Titles, descriptions, indexing and redirects. Structured data (Person, WebSite, FAQPage, Service, breadcrumbs) is generated automatically from published, visible content — never from unverified claims. Nothing here can guarantee rankings, rich results or AI citations."
      />
      <div className="space-y-5">
        <KeywordManager/>
        {data && <Card title="IndexNow status"><p className="text-sm text-slate">{data.indexNowEnabled ? (data.indexNowConfigured ? "Enabled; publication changes are checked every five minutes. Check server logs for accepted submissions." : "Enabled, but the server ownership key is missing or invalid.") : "Disabled. Configure the production domain and key before enabling."}</p></Card>}
        {auth.can('settings:write:content') ? (
          <SettingsForm
            groupKey="seo"
            title="Site-wide defaults"
            fields={[
              {
                key: 'baseUrl',
                label: 'Canonical base URL',
                type: 'text',
                placeholder: 'https://your-domain.com',
                help: 'Your real domain, without a trailing slash. Used for canonical links, the sitemap and structured data.',
              },
              { key: 'defaultTitle', label: 'Homepage / default title', type: 'text', max: 110 },
              { key: 'titleTemplate', label: 'Title template for other pages', type: 'text', max: 110, help: 'Must contain %s, which is replaced by the page title.' },
              { key: 'defaultDescription', label: 'Default meta description', type: 'textarea', max: 320 },
              { key: 'defaultOgMediaId', label: 'Default social sharing image', type: 'mediaId', help: 'Recommended 1200×630.' },
              {key:'allowTrainingBots',label:'Allow GPTBot and ClaudeBot (AI training)',type:'toggle',help:'Independent of AI search crawlers. Disabled by default.'},
              {key:'internationalCoverage',label:'Accept project enquiries from the US and Europe',type:'toggle',help:'Shown in the footer and matching Organization / Service schema. Disable if this coverage is not accurate.'},
              {key:'indexNowEnabled',label:'Enable IndexNow publishing notifications',type:'toggle',help:'Requires INDEXNOW_KEY in the server environment and the canonical production domain.'},
              {
                key: 'robotsPolicy',
                label: 'Search engine visibility',
                type: 'select',
                options: [
                  { value: 'index', label: 'Allow indexing (published pages)' },
                  { value: 'noindex', label: 'Block indexing for the whole site (noindex)' },
                ],
              },
            ]}
          />
        ) : null}

        <Card
          title="Pages in search"
          actions={
            <>
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue-strong underline">
                sitemap.xml
              </a>
              <a href="/robots.txt" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-blue-strong underline">
                robots.txt
              </a>
            </>
          }
        >
          {loading && !data ? <Spinner /> : null}
          <ErrorNote error={error} onRetry={reload} />
          {data ? (
            <>
              <p className="mb-4 text-sm text-slate">
                {data.sitemapCount} URL{data.sitemapCount === 1 ? '' : 's'} in the sitemap. Drafts, unpublished pages, noindex pages and the admin area are never listed.
                {data.robotsPolicy === 'noindex' ? ' The whole site is currently set to noindex.' : ''}
              </p>
              <ul className="grid gap-4 lg:grid-cols-2">
                {data.entries.map((e) => (
                  <li key={`${e.type}-${e.id}`} className="min-w-0">
                    <p className="mb-1.5 flex flex-wrap items-center gap-2 text-sm">
                      <Link to={editLink(e)} className="font-bold text-blue-strong underline-offset-2 hover:underline">
                        {e.name}
                      </Link>
                      <Badge>{e.type}</Badge>
                      {!e.published ? <Badge tone="amber">Not published</Badge> : e.inSitemap ? <Badge tone="green">In sitemap</Badge> : <Badge>Not in sitemap</Badge>}
                    </p>
                    <SnippetPreview
                      baseUrl={data.baseUrl}
                      path={e.path}
                      title={resolveTitle(e)}
                      description={e.metaDescription || (e.type === 'page' ? data.defaultDescription : '')}
                      noindex={e.noindex}
                    />
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </Card>

        <CollectionManager
          title="Redirects"
          endpoint="/redirects"
          itemName="Redirect"
          reorderable={false}
          emptyText="No redirects. Add one when you rename or remove a page so old links keep working."
          fields={[
            { key: 'fromPath', label: 'From path', type: 'text', placeholder: '/old-page', required: true },
            { key: 'toUrl', label: 'To', type: 'url', required: true },
            {
              key: 'statusCode',
              label: 'Type',
              type: 'select',
              numeric: true,
              options: [
                { value: 301, label: '301 — permanent' },
                { value: 302, label: '302 — temporary' },
              ],
              default: 301,
            },
            { key: 'active', label: 'Active', type: 'toggle', default: true },
          ]}
          columns={(r) => (
            <span className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-mono font-bold">{r.fromPath}</span>→<span className="font-mono">{r.toUrl}</span>
              <Badge>{r.statusCode}</Badge>
              {!r.active ? <Badge tone="amber">Inactive</Badge> : null}
            </span>
          )}
        />
      </div>
    </>
  );
}
