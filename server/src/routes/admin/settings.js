import { Router } from 'express';
import { errors, ok, parse } from '../../lib/http.js';
import { audit, safeDiff } from '../../lib/audit.js';
import { cache } from '../../lib/cache.js';
import { mailEnabled } from '../../lib/mailer.js';
import { requirePermission } from '../../middleware/auth.js';
import { assertMediaExists, getMediaMap } from '../../services/media.js';
import { getAllSettings, saveSetting, SETTINGS, SETTING_KEYS } from '../../services/settings.js';
import { can, EDITOR_SETTING_KEYS } from '../../../../shared/permissions.js';

const canWrite = (role, key) => can(role, EDITOR_SETTING_KEYS.includes(key) ? 'settings:write:content' : 'settings:write:sensitive');

export function settingsRouter() {
  const router = Router();
  router.use(requirePermission('settings:read'));

  // Editors only receive the groups they are allowed to change.
  router.get('/', async (req, res) => {
    const all = await getAllSettings();
    const visible = {};
    for (const key of SETTING_KEYS) if (canWrite(req.user.role, key)) visible[key] = all[key];
    const ids = Object.values(visible).flatMap((group) =>
      Object.entries(group)
        .filter(([k]) => /MediaId$/.test(k))
        .map(([, v]) => v),
    );
    const map = await getMediaMap(ids);
    ok(res, { settings: visible, media: Object.fromEntries(map), editableKeys: Object.keys(visible), smtpConfigured: mailEnabled() });
  });

  router.put('/:key', async (req, res) => {
    const key = req.params.key;
    if (!SETTINGS[key]) throw errors.notFound('Unknown settings group.');
    if (!canWrite(req.user.role, key)) throw errors.forbidden();
    const value = parse(SETTINGS[key].schema, req.body ?? {});
    await assertMediaExists(
      Object.entries(value)
        .filter(([k]) => /MediaId$/.test(k))
        .map(([, v]) => v),
    );
    const before = (await getAllSettings())[key];
    await saveSetting(key, key === 'seo' ? {...before,...value} : value, req.user.id);
    await audit(req, 'settings.update', 'settings', key, safeDiff(before, value));
    cache.invalidate();
    ok(res, { key, value: (await getAllSettings())[key] });
  });

  return router;
}
