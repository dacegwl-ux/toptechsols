// One-time provisioning of the first super admin.
// Credentials come ONLY from environment variables — nothing is hardcoded or printed:
//   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long passphrase' ADMIN_NAME='Your Name' npm run create-admin
// Refuses to overwrite an existing account unless --reset-password is passed explicitly.
import { closePool, query, queryOne } from '../db.js';
import { hashPassword, passwordProblems } from '../lib/security.js';

async function main() {
  const email = String(process.env.ADMIN_EMAIL ?? '')
    .trim()
    .toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  const name = String(process.env.ADMIN_NAME ?? '')
    .trim()
    .slice(0, 150);
  const reset = process.argv.includes('--reset-password');

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Set ADMIN_EMAIL to a valid email address.');
  const problems = passwordProblems(password);
  if (problems.length) throw new Error(`ADMIN_PASSWORD is not strong enough: ${problems.join(' ')}`);

  const existing = await queryOne('SELECT id, role FROM admin_users WHERE email = ?', [email]);
  const hash = await hashPassword(password);
  if (existing) {
    if (!reset) throw new Error(`An account for ${email} already exists. Re-run with --reset-password to replace its password.`);
    await query(
      "UPDATE admin_users SET password_hash = ?, role = 'super_admin', active = 1, failed_attempts = 0, locked_until = NULL, password_changed_at = UTC_TIMESTAMP() WHERE id = ?",
      [hash, existing.id],
    );
    await query('DELETE FROM admin_sessions WHERE user_id = ?', [existing.id]);
    await query("INSERT INTO audit_events (actor_id, actor_email, action, resource_type, resource_id) VALUES (NULL, 'cli', 'user.cli_password_reset', 'user', ?)", [
      String(existing.id),
    ]);
    console.log(`Password replaced for super admin ${email}. All of that user's sessions were signed out.`);
  } else {
    const result = await query("INSERT INTO admin_users (email, name, password_hash, role, active, password_changed_at) VALUES (?,?,?,'super_admin',1,UTC_TIMESTAMP())", [
      email,
      name,
      hash,
    ]);
    await query("INSERT INTO audit_events (actor_id, actor_email, action, resource_type, resource_id) VALUES (NULL, 'cli', 'user.cli_create', 'user', ?)", [
      String(result.insertId),
    ]);
    console.log(`Super admin created for ${email}.`);
  }
  console.log('Now remove ADMIN_PASSWORD from your environment / shell history.');
}

main()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(() => closePool());
