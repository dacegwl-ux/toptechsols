// Single source of truth for role-based access control.
// The API enforces these on every /api/admin endpoint; the admin UI uses the
// same matrix to hide actions a role cannot perform.

export const PERMISSIONS = {
  'dashboard:read': ['super_admin', 'editor', 'leads_manager'],
  'quotes:read': ['super_admin', 'leads_manager'],
  'quotes:write': ['super_admin', 'leads_manager'],
  'quotes:export': ['super_admin', 'leads_manager'],
  'quotes:delete': ['super_admin', 'leads_manager'],
  'quotes:purge': ['super_admin'],
  'content:read': ['super_admin', 'editor'],
  'content:write': ['super_admin', 'editor'],
  'content:publish': ['super_admin', 'editor'],
  'media:read': ['super_admin', 'editor'],
  'media:write': ['super_admin', 'editor'],
  'seo:write': ['super_admin', 'editor'],
  'settings:read': ['super_admin', 'editor'],
  'settings:write:content': ['super_admin', 'editor'],
  'settings:write:sensitive': ['super_admin'],
  'users:manage': ['super_admin'],
  'audit:read': ['super_admin'],
};

// Settings groups an editor may change. Everything else is super_admin only.
export const EDITOR_SETTING_KEYS = ['seo', 'layout', 'quoteForm', 'leads'];
export const SENSITIVE_SETTING_KEYS = ['brand', 'theme', 'contact', 'notifications', 'integrations', 'maintenance', 'retention'];

export function can(role, permission) {
  const allowed = PERMISSIONS[permission];
  return Array.isArray(allowed) && allowed.includes(role);
}
