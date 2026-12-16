import { beforeAll, describe, expect, it } from 'vitest';
import { queryOne } from '../src/db.js';
import { signIn } from './helpers.js';
import { PERMISSIONS } from '../../shared/permissions.js';

// Role-based access control is checked endpoint by endpoint for all three roles.
describe('RBAC permission matrix', () => {
  let sessions;
  let pageId;
  beforeAll(async () => {
    sessions = { super_admin: await signIn('super_admin'), editor: await signIn('editor'), leads_manager: await signIn('leads_manager') };
    pageId = Number((await queryOne("SELECT id FROM pages WHERE slug = 'about'")).id);
  });

  const READS = [
    // [path, super_admin, editor, leads_manager]
    ['/dashboard', 200, 200, 200],
    ['/quotes', 200, 403, 200],
    ['/quotes/export.csv', 200, 403, 200],
    ['/quotes/assignees', 200, 403, 200],
    ['/pages', 200, 200, 403],
    ['/sections', 200, 200, 403],
    ['/projects', 200, 200, 403],
    ['/services', 200, 200, 403],
    ['/faqs', 200, 200, 403],
    ['/tools', 200, 200, 403],
    ['/navigation', 200, 200, 403],
    ['/social-links', 200, 200, 403],
    ['/redirects', 200, 200, 403],
    ['/media', 200, 200, 403],
    ['/seo/overview', 200, 200, 403],
    ['/settings', 200, 200, 403],
    ['/users', 200, 403, 403],
    ['/audit', 200, 403, 403],
  ];

  it.each(READS)('GET %s → super_admin %i, editor %i, leads_manager %i', async (path, root, editor, leads) => {
    expect((await sessions.super_admin.get(path)).status).toBe(root);
    expect((await sessions.editor.get(path)).status).toBe(editor);
    expect((await sessions.leads_manager.get(path)).status).toBe(leads);
  });

  it('leads managers cannot change content, media, settings or users', async () => {
    const s = sessions.leads_manager;
    expect((await s.post('/faqs').send({ question: 'Q?', answerHtml: '<p>A</p>', icon: 'clock', status: 'draft' })).status).toBe(403);
    expect((await s.put(`/pages/${pageId}`).send({ title: 'x', content: { sections: [] } })).status).toBe(403);
    expect((await s.post(`/content/${pageId}/publish`).send({})).status).toBe(403);
    expect((await s.post(`/content/${pageId}/preview`).send({})).status).toBe(403);
    expect((await s.post('/media').attach('file', Buffer.from('x'), 'x.png')).status).toBe(403);
    expect((await s.put('/settings/brand').send({})).status).toBe(403);
    expect((await s.post('/users').send({ email: 'a@example.test', name: '', role: 'editor' })).status).toBe(403);
  });

  it('editors cannot read or change quotes, sensitive settings, users or the audit log', async () => {
    const s = sessions.editor;
    expect((await s.get('/quotes/1')).status).toBe(403);
    expect((await s.patch('/quotes/1').send({ status: 'closed' })).status).toBe(403);
    expect((await s.del('/quotes/1')).status).toBe(403);
    for (const key of ['brand', 'theme', 'contact', 'notifications', 'integrations', 'maintenance', 'retention']) {
      expect((await s.put(`/settings/${key}`).send({})).status, key).toBe(403);
    }
    expect((await s.patch(`/users/${s.user.id}`).send({ role: 'super_admin' })).status).toBe(403);
    // Editors only receive the settings groups they may edit.
    const settings = (await s.get('/settings')).body.data;
    expect(settings.editableKeys.sort()).toEqual(['layout', 'leads', 'quoteForm', 'seo']);
    expect(settings.settings.notifications).toBeUndefined();
  });

  it('the dashboard only returns figures the role may see', async () => {
    const editor = (await sessions.editor.get('/dashboard')).body.data;
    expect(editor.content).toBeDefined();
    expect(editor.quotes).toBeUndefined();
    const leads = (await sessions.leads_manager.get('/dashboard')).body.data;
    expect(leads.quotes).toBeDefined();
    expect(leads.content).toBeUndefined();
    expect(leads.quotes.perDay).toHaveLength(30);
    const root = (await sessions.super_admin.get('/dashboard')).body.data;
    expect(root.quotes && root.content).toBeTruthy();
  });

  it('every permission in the shared matrix names only known roles', () => {
    for (const [permission, roles] of Object.entries(PERMISSIONS)) {
      expect(roles.length, permission).toBeGreaterThan(0);
      for (const role of roles) expect(['super_admin', 'editor', 'leads_manager']).toContain(role);
      expect(roles, permission).toContain('super_admin');
    }
  });
});
