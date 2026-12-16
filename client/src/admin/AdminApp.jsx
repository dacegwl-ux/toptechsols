import { useRef } from 'react';
import { Link, Route, Routes } from 'react-router';
import { LazyMotion, domAnimation } from 'motion/react';
import { AuthProvider, useAuth } from './auth.jsx';
import { EmptyState, FeedbackProvider, Spinner, UnsavedProvider } from './ui.jsx';
import { Shell } from './Shell.jsx';
import { Account, Login, SetPassword } from './pages/Auth.jsx';
import { Articles } from './pages/Articles.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { QuoteDetail, Quotes } from './pages/Quotes.jsx';
import { PageEditor, PagesList } from './pages/Pages.jsx';
import { Preview } from './pages/Preview.jsx';
import { ProjectEditor, ProjectsList } from './pages/Projects.jsx';
import { FaqsPage, NavigationPage, ServicesPage, TeamPage, ToolsPage } from './pages/Collections.jsx';
import { MediaLibrary } from './pages/Media.jsx';
import { BulkImages } from './pages/BulkImages.jsx';
import { SeoPage } from './pages/Seo.jsx';
import { SettingsPage } from './pages/Settings.jsx';
import { AuditPage, UsersPage } from './pages/Users.jsx';

// The API enforces permissions on every request; this guard only keeps the UI honest.
function Guard({ permission, children }) {
  const auth = useAuth();
  if (!auth.can(permission)) {
    return (
      <EmptyState title="You do not have access to this area.">
        <Link to="/admin" className="font-semibold text-blue-strong underline">
          Back to the dashboard
        </Link>
      </EmptyState>
    );
  }
  return children;
}

function AdminRoutes() {
  const auth = useAuth();
  const wasSignedIn = useRef(false);
  if (auth.status === 'in') wasSignedIn.current = true;

  if (auth.status === 'loading') {
    return (
      <div className="grid min-h-svh place-items-center">
        <Spinner />
      </div>
    );
  }
  if (auth.status !== 'in') {
    return (
      <Routes>
        <Route path="/admin/set-password" element={<SetPassword />} />
        <Route path="*" element={<Login ended={wasSignedIn.current} />} />
      </Routes>
    );
  }
  const g = (permission, element) => <Guard permission={permission}>{element}</Guard>;
  return (
    <Routes>
      <Route path="/admin/set-password" element={<SetPassword />} />
      <Route path="/admin/preview/:id" element={g('content:read', <Preview />)} />
      <Route path="/admin" element={<Shell />}>
        <Route index element={<Dashboard />} />
        <Route path="account" element={<Account />} />
        <Route path="quotes" element={g('quotes:read', <Quotes />)} />
        <Route path="quotes/:id" element={g('quotes:read', <QuoteDetail />)} />
        <Route path="articles" element={g('content:read', <Articles />)} />
        <Route path="pages" element={g('content:read', <PagesList />)} />
        <Route path="pages/:id" element={g('content:read', <PageEditor />)} />
        <Route path="projects" element={g('content:read', <ProjectsList />)} />
        <Route path="projects/:id" element={g('content:read', <ProjectEditor />)} />
        <Route path="services" element={g('content:read', <ServicesPage />)} />
        <Route path="faqs" element={g('content:read', <FaqsPage />)} />
        <Route path="tools" element={g('content:read', <ToolsPage />)} />
        <Route path="team" element={g('content:read', <TeamPage />)} />
        <Route path="navigation" element={g('content:read', <NavigationPage />)} />
        <Route path="media" element={g('media:read', <MediaLibrary />)} />
        <Route path="media/bulk" element={g('media:write', <BulkImages />)} />
        <Route path="seo" element={g('content:read', <SeoPage />)} />
        <Route path="settings" element={g('settings:read', <SettingsPage />)} />
        <Route path="users" element={g('users:manage', <UsersPage />)} />
        <Route path="audit" element={g('audit:read', <AuditPage />)} />
        <Route path="*" element={<EmptyState title="That admin page does not exist." />} />
      </Route>
    </Routes>
  );
}

export function AdminApp() {
  return (
    <LazyMotion features={domAnimation}>
      <AuthProvider>
        <FeedbackProvider>
          <UnsavedProvider>
            <div className="tts-admin"><AdminRoutes /></div>
          </UnsavedProvider>
        </FeedbackProvider>
      </AuthProvider>
    </LazyMotion>
  );
}
