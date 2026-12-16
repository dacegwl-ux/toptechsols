# Roles and permissions

Source of truth: [`shared/permissions.js`](../shared/permissions.js). The API enforces it on **every**
`/api/admin` endpoint (`requirePermission` in `server/src/middleware/auth.js`); the admin UI uses the same
matrix only to hide what a role cannot do. The matrix is exercised role-by-role in `server/tests/rbac.test.js`
and `e2e/admin.spec.js`.

| Capability | Permission | super_admin | editor | leads_manager |
|---|---|:-:|:-:|:-:|
| Dashboard (figures limited to what the role may see) | `dashboard:read` | ✅ | ✅ content only | ✅ quotes only |
| Read quote requests, notes, assignees | `quotes:read` | ✅ | ❌ | ✅ |
| Change status / assignment, add internal notes | `quotes:write` | ✅ | ❌ | ✅ |
| Export quotes as CSV | `quotes:export` | ✅ | ❌ | ✅ |
| Delete (soft) and restore quotes | `quotes:delete` | ✅ | ❌ | ✅ |
| Permanently delete a quote, run the retention job | `quotes:purge` | ✅ | ❌ | ❌ |
| Read pages, sections, projects, services, FAQs, tools, navigation, social links, redirects, SEO overview | `content:read` | ✅ | ✅ | ❌ |
| Create / edit / reorder / delete that content; save drafts | `content:write` | ✅ | ✅ | ❌ |
| Publish, unpublish, roll back pages | `content:publish` | ✅ | ✅ | ❌ |
| Browse the media library | `media:read` | ✅ | ✅ | ❌ |
| Upload, edit, replace, delete media | `media:write` | ✅ | ✅ | ❌ |
| Per-page SEO metadata | `seo:write` | ✅ | ✅ | ❌ |
| Settings: SEO defaults, header/footer text, quote-form options | `settings:write:content` | ✅ | ✅ | ❌ |
| Settings: brand, theme, contact details, notifications, integrations (analytics ID), maintenance mode, data retention | `settings:write:sensitive` | ✅ | ❌ | ❌ |
| Users: invite, roles, activate/deactivate, reset links, delete | `users:manage` | ✅ | ❌ | ❌ |
| Audit log | `audit:read` | ✅ | ❌ | ❌ |

Additional rules enforced by the API:

- Editors only **receive** the settings groups they may edit (`GET /api/admin/settings`).
- A user cannot change their own role, deactivate or delete themselves; at least one active super admin must remain.
- A role change or deactivation revokes that user's sessions immediately.
- Unauthenticated requests get `401`; authenticated but not permitted get `403`.
- Secrets (database, SMTP, session salt) are **not** editable in the CMS at all; they live in the server environment.
