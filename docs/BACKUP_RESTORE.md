# Backup and restore

Two things hold all site data: the **MariaDB database** and the **upload directory** (`UPLOAD_DIR`).
The code can always be rebuilt from the repository.

## Back up

```bash
npm run backup
```

Writes into `BACKUP_DIR` (default `storage/backups`, files are `chmod 600`):

- `db-<database>-<UTC timestamp>.sql.gz` — `mariadb-dump --single-transaction` (consistent, no downtime)
- `media-<UTC timestamp>.tar.gz` — every uploaded file

The database password is passed to the dump program through its environment, never on the command line.

Schedule it (as the app user, `crontab -e`) and **copy the files off the server**:

```cron
15 2 * * *  cd /var/www/sikandar-portfolio && /usr/bin/npm run backup >> storage/backups/backup.log 2>&1
45 2 * * *  find /var/www/sikandar-portfolio/storage/backups -name '*.gz' -mtime +14 -delete
```

A backup that stays on the same server does not protect against losing the server. Sync `storage/backups` to
separate storage (another host, object storage, or your computer) — for example with `rclone` or `rsync`.
On a Hostinger VPS, also enable the provider's snapshots/weekly backups as a second layer.

Backups contain personal data (quote requests) and password hashes: store them encrypted and restrict access.

## Restore

```bash
# Into the configured database (overwrites it — asks for --yes):
npm run restore -- storage/backups/db-sikandar_prod-20261115-021500.sql.gz --media storage/backups/media-20261115-021500.tar.gz --yes
sudo systemctl restart sikandar-portfolio
```

The restore user needs schema privileges (use the migration user: `DB_USER=… DB_PASSWORD=… npm run restore -- …`).

## Restore test (do this regularly)

Restore into a scratch database and compare, without touching the live site:

```bash
sudo mariadb -e "CREATE DATABASE restore_test CHARACTER SET utf8mb4; GRANT ALL ON restore_test.* TO 'sikandar_migrate'@'localhost';"
UPLOAD_DIR=/tmp/restore-test-uploads npm run restore -- <db-file.sql.gz> --database restore_test --media <media-file.tar.gz> --yes
sudo mariadb -e "CHECKSUM TABLE sikandar_prod.pages, restore_test.pages; SELECT COUNT(*) FROM restore_test.quote_requests;"
sudo mariadb -e "DROP DATABASE restore_test;" && rm -rf /tmp/restore-test-uploads
```

This exact procedure was run during development (15 Nov 2026, MariaDB 10.11): all 13 compared tables had
identical row counts, `CHECKSUM TABLE` matched for `pages` and `content_revisions`, and all 22 media files were
restored. See [QA_REPORT.md](QA_REPORT.md).

## What is not automated

- Off-site copying and encryption of backups (depends on where you store them).
- Point-in-time recovery (would need MariaDB binary logs).
- Monitoring that the nightly job actually ran — check `backup.log` or add an alert.
