# Deploying to Hostinger

## First: which Hostinger product do you have?

This application needs **all** of the following from the host:

| Requirement | Why |
|---|---|
| A **persistent Node.js process** (Node 22+) | Server-renders every public page and runs the API/admin |
| **MariaDB** (10.6+) reachable from that process | All content, quotes, users, sessions |
| A **persistent, writable directory** | Uploaded media (`UPLOAD_DIR`) and backups must survive deployments and restarts |
| **Environment variables / secrets** | Database password, IP hash salt, SMTP password |
| **HTTPS** | Session cookies are `Secure`; forms carry personal data |
| Ability to install npm packages with **native binaries** | `argon2` and `sharp` (prebuilt Linux x64/arm64 binaries are downloaded on install) |

What Hostinger's own help pages say (checked November 2026 — **verify against your actual plan in your
Hostinger dashboard before buying or deploying**; this project has not been deployed to Hostinger by its author):

| Hostinger product | Can it run this app? |
|---|---|
| **VPS** (KVM plans) | **Yes** — full control; manual setup. This is **Option A** below and the path this guide documents in most detail. |
| **Business Web Hosting / Cloud plans** with the managed **Node.js web app** feature | **Probably** — Hostinger documents managed Node.js apps (GitHub or file-upload deploy, Express supported) on Business and Cloud plans. See **Option B** and its "verify first" list. |
| **Single / Premium shared hosting** (PHP + MySQL only) | **No.** Shared PHP hosting does not give you a persistent Node process. Do not try to run this with cron jobs or `.htaccess` tricks. Upgrade, or use a VPS. |

Sources: [Node.js hosting options at Hostinger](https://www.hostinger.com/support/1583661-is-node-js-supported-at-hostinger/) ·
[How to add a Node.js web app in Hostinger](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/).

A "static frontend on shared hosting + API elsewhere" split is **not** supported by this build: public pages
are rendered by Node, so the whole site lives where Node runs.

---

## Option A — Hostinger VPS (Ubuntu 22.04 / 24.04)

Replace `your-domain.example` and choose your own passwords. Commands marked `sudo` run as an administrator.

### 1. Server basics

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx mariadb-server git ufw
sudo ufw allow OpenSSH && sudo ufw allow 'Nginx Full' && sudo ufw enable   # MariaDB port 3306 stays closed to the internet
```

Install the current Node.js LTS (22 or newer), for example from NodeSource:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
node -v
```

Create an unprivileged user that will own and run the app:

```bash
sudo adduser --system --group --home /var/www/sikandar-portfolio sikandar
```

### 2. Database (least privilege)

```bash
sudo mariadb-secure-installation
sudo mariadb
```

```sql
CREATE DATABASE sikandar_prod CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- Runtime user: data access only.
CREATE USER 'sikandar_app'@'localhost' IDENTIFIED BY 'CHOOSE-A-LONG-RANDOM-PASSWORD';
GRANT SELECT, INSERT, UPDATE, DELETE ON sikandar_prod.* TO 'sikandar_app'@'localhost';
-- Migration user: schema changes, used only when you run `npm run migrate`.
CREATE USER 'sikandar_migrate'@'localhost' IDENTIFIED BY 'CHOOSE-ANOTHER-PASSWORD';
GRANT ALL ON sikandar_prod.* TO 'sikandar_migrate'@'localhost';
-- Backups need read + lock access.
GRANT LOCK TABLES, SHOW VIEW, TRIGGER ON sikandar_prod.* TO 'sikandar_app'@'localhost';
FLUSH PRIVILEGES;
```

(Simpler alternative: one user with the grants shown in the README. The split above is the least-privilege setup.)

### 3. Code, configuration, build

```bash
sudo -u sikandar git clone <your-repository-url> /var/www/sikandar-portfolio
cd /var/www/sikandar-portfolio
sudo -u sikandar cp .env.example .env
sudo chmod 600 .env && sudo chown sikandar:sikandar .env
sudo -u sikandar nano .env
```

Set at least: `NODE_ENV=production`, `HOST=127.0.0.1`, `PORT=3000`, `APP_BASE_URL=https://your-domain.example`,
`TRUST_PROXY=1`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=sikandar_prod`, and `IP_HASH_SALT` (`openssl rand -hex 32`).

```bash
sudo -u sikandar npm ci
sudo -u sikandar npm run build
# Migrations with the migration user (not stored in .env):
sudo -u sikandar env DB_USER=sikandar_migrate DB_PASSWORD='…' npm run migrate
sudo -u sikandar npm run seed
# One-time first super admin. Type the password at the prompt so it is not saved in shell history:
read -rs ADMIN_PASSWORD && export ADMIN_PASSWORD
sudo -u sikandar env ADMIN_EMAIL=you@your-domain.example ADMIN_NAME='Your Name' ADMIN_PASSWORD="$ADMIN_PASSWORD" npm run create-admin
unset ADMIN_PASSWORD
```

`storage/uploads` and `storage/backups` live inside the app directory on the VPS disk and are **not** touched
by `git pull` or builds (they are git-ignored). Keep them that way, or point `UPLOAD_DIR` / `BACKUP_DIR` at
another persistent path.

### 4. Keep the process running (systemd)

```bash
sudo cp deploy/sikandar-portfolio.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now sikandar-portfolio
systemctl status sikandar-portfolio
curl -s http://127.0.0.1:3000/api/health          # → {"data":{"status":"ok","db":"up",…}}
```

(PM2 alternative: `deploy/ecosystem.config.cjs`.) Run **one** instance — the content cache and rate limiters
are in-process.

### 5. Nginx reverse proxy + HTTPS

```bash
sudo cp deploy/nginx.conf.example /etc/nginx/sites-available/sikandar-portfolio
sudo nano /etc/nginx/sites-available/sikandar-portfolio      # set server_name and paths
sudo ln -s /etc/nginx/sites-available/sikandar-portfolio /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.example -d www.your-domain.example
```

Point the domain's DNS **A record** at the VPS IP first. Certbot adds the HTTPS server block and the HTTP→HTTPS
redirect and renews automatically (`systemctl list-timers | grep certbot`).

### 6. Updating the site later

```bash
cd /var/www/sikandar-portfolio
npm run backup                                   # always back up first
sudo -u sikandar git pull
sudo -u sikandar npm ci && sudo -u sikandar npm run build
sudo -u sikandar env DB_USER=sikandar_migrate DB_PASSWORD='…' npm run migrate
sudo systemctl restart sikandar-portfolio
```

Content changes made in the CMS need **no** deployment — publishing updates the live HTML immediately.

---

## Option B — Hostinger managed Node.js web app (Business / Cloud plans)

This route has not been deployed by the author; the start-up behaviour was tested locally (empty database,
production build, upload folder outside the app, no `NODE_ENV` set).

### 1. Create the database first
hPanel → **Databases → MySQL Databases**: create a database and user. Write down the database name, user,
password and the **host** hPanel shows (often `localhost`). Hostinger's "MySQL" databases are MariaDB.

### 2. Create the web app and fill in the form

| Field | Value |
|---|---|
| Framework preset | **Other** |
| Node version | **22.x** |
| Root directory | **sikandar-portfolio** (the folder inside the zip) |
| Build command | **npm run build** — if the build log says `vite: not found`, use `npm ci --include=dev && npm run build` |
| Package manager | **npm** |
| Output directory | **leave empty** (the server serves the built files itself) |
| Entry file | **server/start.cjs** |

### 3. Environment variables

| Variable | Value |
|---|---|
| `APP_BASE_URL` | `https://your-domain.com` (exact, no trailing slash) |
| `DB_HOST` | host from step 1 (often `localhost`) |
| `DB_PORT` | `3306` |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | from step 1 |
| `IP_HASH_SALT` | any random string of 32+ letters and digits (e.g. from a password generator) |
| `TRUST_PROXY` | `1` |
| `UPLOAD_DIR` | an **absolute** folder outside the app, e.g. `/home/u123456789/sikandar-data/uploads` |
| `BACKUP_DIR` | e.g. `/home/u123456789/sikandar-data/backups` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | your first admin account (password: 12+ characters with a letter and a number or symbol) |

Do **not** add `NODE_ENV` (the start file sets it; setting it in the panel can stop the build tools from being
installed). `PORT` is normally provided by Hostinger; `HOST` defaults to `0.0.0.0` in `server/start.js`.
Your account folder (`/home/u…`) is shown in hPanel's File Manager or SSH access page.

### 4. Deploy
`server/start.js` sets everything up on start: it creates the tables, adds the starter content, creates the
first super admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` **only if no admin exists yet**, then starts the site.
The first start takes about 15 seconds (it generates the starter images); later starts take about a second.
No SSH is needed.

### 5. After the first successful deploy
1. Sign in at `https://your-domain.com/admin`.
2. **Delete `ADMIN_PASSWORD`** from the environment variables and redeploy (it is never used again, and changing it does not change your password — use Account → Change password).
3. Enable SSL for the domain in hPanel if it is not on yet.
4. **Persistence test:** upload an image in the Media library, redeploy, and check it is still there. If it disappears, `UPLOAD_DIR` is not persistent — choose another folder or use a VPS.

If the site does not start, open the app's **logs** in hPanel: start-up problems are logged as JSON lines with
`"event":"startup_failed"` (usually a wrong database host, user or password).

## Go-live checklist

- [ ] `https://your-domain.example/api/health` returns `status: ok`.
- [ ] **View source** of `/` and of a project page (`/portfolio/…`): the headings, text and `<title>` are in the raw HTML (not just an empty `<div id="root">`).
- [ ] Admin → SEO → **Canonical base URL** is your real `https://` domain; `/sitemap.xml` and `/robots.txt` show it.
- [ ] HTTP redirects to HTTPS; the `sid` cookie shows `Secure; HttpOnly; SameSite=Strict` after signing in.
- [ ] Upload an image in the media library, redeploy/restart, and confirm it is still there.
- [ ] Submit the quote form; the request appears in Admin → Quote requests; (if SMTP is set) the notification arrives.
- [ ] `.env` is not readable from the web (`https://your-domain.example/.env` → 404) and port 3306 is not open publicly.
- [ ] `npm run backup` works; a scheduled backup is in place and a **restore test** has been done ([BACKUP_RESTORE.md](BACKUP_RESTORE.md)).
- [ ] Everything in [CONTENT_TODO.md](../CONTENT_TODO.md) is resolved (portrait, contact details, project content, privacy notice…).
- [ ] An uptime check on `/api/health` and log review (`journalctl -u sikandar-portfolio`) are set up.
- [ ] Submit the sitemap in Google Search Console / Bing Webmaster Tools once content is final.
