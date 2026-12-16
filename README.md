# Sikandar Iqbal — Portfolio website + admin CMS

Production-oriented full-stack website for **Sikandar Iqbal — Web Developer & Designer**, built from the
approved build kit.

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite 6, **JavaScript / JSX** (no TypeScript, no Next.js), React Router, Lucide, Motion |
| Styling | Tailwind CSS v4 + design tokens (`client/src/index.css`) — Manrope headings, Inter body (self-hosted) |
| Backend | Node.js + Express 5 REST API (ES modules), Zod validation, Helmet, express-rate-limit, Argon2id |
| Database | MariaDB via `mysql2/promise` prepared statements, versioned SQL migrations, idempotent seed |
| Rendering | **Express server-side rendering** of every public route (see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)) |
| Tests | Vitest + React Testing Library, Vitest + Supertest (real MariaDB), Playwright (desktop + mobile) |

What you get:

- **Public site** — `/`, `/about`, `/services`, `/services/:slug`, `/portfolio`, `/portfolio/:slug`, `/contact`,
  `/privacy` (+ any page created in the CMS). The homepage follows the approved 12-part order and exact hero copy.
- **Admin CMS** at `/admin` — dashboard, quote CRM, page/section editor with draft → preview → publish →
  rollback, portfolio, services, FAQs, tools, navigation/footer, media library, SEO manager + redirects,
  settings, users/roles, audit log.
- **Quotation system** — validated public form persisted to MariaDB; private CRM with status, notes,
  assignment, CSV export and retention.
- **SEO / GEO / AEO** — server-rendered HTML, per-page metadata, canonical, Open Graph, JSON-LD grounded in
  visible content, dynamic `sitemap.xml`, `robots.txt`, `llms.txt`.

> **Before launch, read [CONTENT_TODO.md](CONTENT_TODO.md).** Facts that were not supplied (portrait, contact
> details, social links, project screenshots/case studies, privacy details …) are deliberately left empty or
> hidden instead of being invented.

## Repository layout

```
client/      React + Vite app (public site in src/public, admin in src/admin, SSR entry in src/entry-server.jsx)
server/      Express API, SSR layer, CLI tools (migrate, seed, create-admin, backup, restore, retention), API tests
shared/      Code used by BOTH sides: content model, validation schemas, permissions, SEO head builder, routing
database/    migrations/*.sql (versioned) and seeds/ (approved starting content + supplied illustrations)
e2e/         Playwright end-to-end tests
deploy/      Nginx, systemd and PM2 examples
docs/        Architecture, API contract (OpenAPI), permissions, content model, deployment, security, QA report
storage/     Runtime data: uploads/ (media) and backups/ — NOT in git, must be on persistent disk
```

## Requirements

- Node.js **22 or newer** (developed and tested on 22.23; use the current LTS your host offers)
- MariaDB **10.6+** (developed and tested on 10.11)
- npm 10+

## Local setup

```bash
npm install
cp .env.example .env          # then fill in DB_* and IP_HASH_SALT; set NODE_ENV=development, APP_BASE_URL=http://localhost:3000
```

Create the database and a dedicated user (run as a MariaDB administrator; choose your own password):

```sql
CREATE DATABASE sikandar_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'sikandar_app'@'localhost' IDENTIFIED BY 'choose-a-strong-password';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, DROP, REFERENCES ON sikandar_dev.* TO 'sikandar_app'@'localhost';
```

Then:

```bash
npm run migrate               # apply database/migrations/*.sql
npm run seed                  # approved starting content (safe to re-run; never overwrites)
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long passphrase 123' ADMIN_NAME='Your Name' npm run create-admin
npm run dev                   # http://localhost:3000  (site)  ·  http://localhost:3000/admin  (CMS)
```

`npm run dev` starts **one** process: Express serves the API and server-renders pages through Vite's
middleware (hot reload included). There is no separate frontend server or proxy to configure.

There are **no default or demo admin credentials**. The first super admin is created once from environment
variables; everyone else is invited from Admin → Users.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server (Express + Vite middleware, SSR, watch mode) |
| `npm run build` | Production build: `client/dist/client` (browser) and `client/dist/server` (SSR bundle) |
| `npm start` | Production start (`server/start.js`): applies migrations, seeds missing starter content, creates the first admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` if none exists, then starts the server. Requires `npm run build` first |
| `npm run migrate` / `npm run migrate:status` | Apply / list schema migrations |
| `npm run seed` | Insert the approved starting content where nothing exists yet |
| `npm run create-admin` | One-time super admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` (`-- --reset-password` to replace a password) |
| `npm run backup` | gzip SQL dump + tar.gz of uploads into `BACKUP_DIR` |
| `npm run restore -- <file.sql.gz> [--database name] [--media file.tar.gz] --yes` | Restore a backup |
| `npm run retention` | Apply the quote data-retention policy once (the server also runs it daily) |
| `npm test` | Component tests + API tests |
| `npm run test:e2e` | Playwright against the production build (run `npm run build` first) |
| `npm run lint` · `npm run format` · `npm run format:check` | ESLint · Prettier |

## Testing

API and end-to-end tests use **real MariaDB databases** that are dropped and rebuilt on every run, so they need
two extra databases the app user may fully control (never point them at real data):

```sql
CREATE DATABASE sikandar_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE sikandar_e2e  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL ON sikandar_test.* TO 'sikandar_app'@'localhost';
GRANT ALL ON sikandar_e2e.*  TO 'sikandar_app'@'localhost';
```

```bash
npm test                      # 24 component tests + 83 API tests
npm run build && npm run test:e2e
```

See [docs/TESTING.md](docs/TESTING.md) and the results in [docs/QA_REPORT.md](docs/QA_REPORT.md).

## Deployment

The site needs a **persistent Node.js process** (it server-renders pages and runs the API), MariaDB and a
persistent upload directory. Step-by-step guides for a Hostinger VPS and for Hostinger's managed Node.js web
app hosting are in [docs/DEPLOYMENT_HOSTINGER.md](docs/DEPLOYMENT_HOSTINGER.md). Plain shared PHP hosting
cannot run it.

## Documentation

| Document | Contents |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System overview, request flow, SSR strategy and trade-offs, caching, ERD |
| [docs/API.md](docs/API.md) · [docs/openapi.yaml](docs/openapi.yaml) | REST API contract and conventions |
| [docs/PERMISSIONS.md](docs/PERMISSIONS.md) | Role / permission matrix |
| [docs/CONTENT_MODEL.md](docs/CONTENT_MODEL.md) | Pages, sections, collections, settings; publishing workflow |
| [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md) | How to use the CMS day to day |
| [docs/DEPLOYMENT_HOSTINGER.md](docs/DEPLOYMENT_HOSTINGER.md) | Hostinger VPS and managed Node.js deployment, HTTPS, go-live checklist |
| [docs/BACKUP_RESTORE.md](docs/BACKUP_RESTORE.md) | Backups, restore procedure, restore test |
| [docs/SECURITY.md](docs/SECURITY.md) | Security controls and operational duties |
| [docs/SEO_GEO_AEO.md](docs/SEO_GEO_AEO.md) | What is implemented and the pre-launch checklist |
| [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md) | Accessibility implementation and checklist |
| [docs/TESTING.md](docs/TESTING.md) | How the test suites are organised and run |
| [docs/QA_REPORT.md](docs/QA_REPORT.md) | What was actually tested, results, and remaining gaps |
| [CONTENT_TODO.md](CONTENT_TODO.md) | Facts and assets the owner must supply before launch |
