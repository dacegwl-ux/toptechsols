import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { PublicApp } from './public/PublicApp.jsx';

// Called by server/src/ssr.js for every public request.
export function render(url, initialData) {
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <PublicApp initialData={initialData} />
      </StaticRouter>
    </StrictMode>,
  );
  return { html };
}
