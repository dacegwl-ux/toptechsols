import { useEffect } from 'react';
import { useParams } from 'react-router';
import { api } from '../api.js';
import { ErrorNote, Spinner, useLoad } from '../ui.jsx';
import { RouteContent, SiteFrame } from '../../public/PublicApp.jsx';

// Renders a page DRAFT with the real public components. The data comes from an authenticated,
// no-store admin endpoint, so a preview is never public, cached or indexable.
export function Preview() {
  const { id } = useParams();
  const { loading, data, error, reload } = useLoad(() => api.post(`/content/${id}/preview`, {}), [id]);
  useEffect(() => {
    document.title = 'Draft preview · Admin';
  }, []);
  if (loading) return <Spinner label="Loading preview…" />;
  if (error)
    return (
      <div className="p-6">
        <ErrorNote error={error} onRetry={reload} />
      </div>
    );
  return (
    <div
      // Links are inert in preview: it shows one draft page, not the live site.
      onClickCapture={(e) => {
        const link = e.target.closest?.('a');
        if (link && !link.getAttribute('href')?.startsWith('#')) e.preventDefault();
      }}
    >
      <div role="status" className="flex flex-wrap items-center justify-center gap-x-3 bg-[#7a2e0e] px-4 py-2 text-center text-sm font-bold text-white">
        Draft preview — not public. Links and the quote form are disabled here.
        <button type="button" className="underline" onClick={reload}>
          Reload draft
        </button>
      </div>
      <SiteFrame site={data.site}>
        <RouteContent route={data.route} preview />
      </SiteFrame>
    </div>
  );
}
