import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import {
  ExternalLink,
  FileText,
  CalendarDays,
  FolderKanban,
  CircleHelp,
  Images,
  ImageUp,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Navigation,
  ScrollText,
  SearchCheck,
  Settings,
  Users,
  Wrench,
  UsersRound,
  X,
  BriefcaseBusiness,
} from 'lucide-react';
import { useAuth } from './auth.jsx';
import { Button, cx, useLeaveGuard } from './ui.jsx';
import { ROLE_LABELS } from '../../../shared/constants.js';

const NAV = [
  { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard:read' },
  { to: '/admin/quotes', label: 'Quote requests', icon: Inbox, permission: 'quotes:read' },
  { to: '/admin/articles', label: 'Blog & publishing', icon: CalendarDays, permission: 'content:read' },
  { to: '/admin/pages', label: 'Pages & sections', icon: FileText, permission: 'content:read' },
  { to: '/admin/projects', label: 'Portfolio', icon: FolderKanban, permission: 'content:read' },
  { to: '/admin/services', label: 'Services', icon: BriefcaseBusiness, permission: 'content:read' },
  { to: '/admin/faqs', label: 'FAQs', icon: CircleHelp, permission: 'content:read' },
  { to: '/admin/team', label: 'Team', icon: UsersRound, permission: 'content:read' },
  { to: '/admin/tools', label: 'Tools', icon: Wrench, permission: 'content:read' },
  { to: '/admin/navigation', label: 'Navigation & footer', icon: Navigation, permission: 'content:read' },
  { to: '/admin/media', end: true, label: 'Media library', icon: Images, permission: 'media:read' },
  { to: '/admin/media/bulk', label: 'Bulk image upload', icon: ImageUp, permission: 'media:write' },
  { to: '/admin/seo', label: 'SEO', icon: SearchCheck, permission: 'content:read' },
  { to: '/admin/settings', label: 'Settings', icon: Settings, permission: 'settings:read' },
  { to: '/admin/users', label: 'Users', icon: Users, permission: 'users:manage' },
  { to: '/admin/audit', label: 'Audit log', icon: ScrollText, permission: 'audit:read' },
];

export function Shell() {
  const auth = useAuth();
  const guard = useLeaveGuard();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [location.pathname]);

  const items = NAV.filter((n) => auth.can(n.permission));
  const nav = (
    <nav aria-label="Admin">
      <ul className="space-y-0.5">
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={guard}
              className={({ isActive }) =>
                cx(
                  'flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition',
                  isActive ? 'bg-white/15 text-white' : 'text-white/80 hover:bg-white/10 hover:text-white',
                )
              }
            >
              <item.icon size={18} aria-hidden="true" />
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );

  return (
    <div className="min-h-svh bg-[#f1f5fa] lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a href="#admin-main" className="skip-link">
        Skip to main content
      </a>
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-svh flex-col overflow-y-auto admin-sidebar bg-navy p-4 text-white lg:flex">
        <div className="admin-brand mb-5 flex items-center gap-3 px-2"><img src="/tts-brand.svg" alt=""/><div className="font-extrabold">TopTechSolutions<small>Content management</small></div></div>
        {nav}
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink size={18} aria-hidden="true" />
          View website
        </a>
      </aside>

      <div className="min-w-0">
        <header className="admin-topbar sticky top-0 z-40 flex min-h-14 items-center justify-between gap-3 border-b border-line bg-white px-4 lg:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="admin-drawer"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </Button>
            <span className="font-[family-name:var(--font-heading)] font-extrabold lg:hidden">Site admin</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden text-right leading-tight sm:block">
              <span className="block font-bold">{auth.user.name || auth.user.email}</span>
              <span className="block text-xs text-slate">{ROLE_LABELS[auth.user.role]}</span>
            </span>
            <NavLink to="/admin/account" onClick={guard} className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-ice" aria-label="Account and password">
              <KeyRound size={18} aria-hidden="true" />
            </NavLink>
            <Button
              size="sm"
              icon={LogOut}
              onClick={(e) => {
                if (guard(e)) auth.logout();
              }}
            >
              Sign out
            </Button>
          </div>
        </header>
        {open ? (
          <div id="admin-drawer" className="border-b border-line admin-sidebar bg-navy p-3 lg:hidden">
            {nav}
          </div>
        ) : null}
        <main id="admin-main" tabIndex={-1} className="mx-auto w-full max-w-[82rem] p-4 outline-none lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
