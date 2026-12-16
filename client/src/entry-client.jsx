import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import './index.css';
import { PublicApp } from './public/PublicApp.jsx';

const container = document.getElementById('root');
const isAdmin = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/');

if (isAdmin) {
  // The admin area is a separate, lazily loaded bundle and is never server-rendered.
  import('./admin/AdminApp.jsx').then(({ AdminApp }) => {
    createRoot(container).render(
      <StrictMode>
        <BrowserRouter>
          <AdminApp />
        </BrowserRouter>
      </StrictMode>,
    );
  });
} else {
  const initialData = JSON.parse(document.getElementById('app-data').textContent);
  hydrateRoot(
    container,
    <StrictMode>
      <BrowserRouter>
        <PublicApp initialData={initialData} />
      </BrowserRouter>
    </StrictMode>,
  );
}
