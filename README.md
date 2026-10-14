# EduBari website

Next.js 16 (App Router) + PostgreSQL. Public website, admin panel, School ERP subscription billing
(bKash / Nagad / manual) and AI credit sales.

## Local development

```bash
cp .env.example .env        # fill in ADMIN_SESSION_SECRET, email, payment keys ...
npm install
npm run db:dev              # local PostgreSQL (PGlite), data in .pgdata/ — keep this terminal open
npm run db:migrate          # in a second terminal: create / update the schema
npm run db:seed             # default plans, AI packages, blog posts
npm run admin:reset -- --email you@example.com   # local admin (asks for a password)
npm run dev
```

`npm run db:dev` needs these in `.env.development.local` (local only — not read in production):
`PGHOST=127.0.0.1`, `PGPORT=54320`, `PGUSER=postgres`, `PGPASSWORD=postgres`, `PGDATABASE=postgres`,
`PGSSLMODE=disable`, `DB_POOL_MAX=4`. With a normal PostgreSQL install, point the `PG*` values at it instead.

If the admin login says "Database unavailable", the database is not running or the `PG*` settings are wrong.

## Database

| Command | What it does |
|---|---|
| `npm run db:migrate` | Applies pending `migrations/NNNN_name.sql` files (each in its own transaction, under a lock). Runs automatically when the Docker container starts. |
| `npm run db:status` | Lists applied / pending migrations. |
| `npm run db:seed` | Plans shown on the site (`lib/default-plans.json`), AI packages, sample blog posts — added when missing, never overwritten. Creates the main admin / sets its password from `SEED_ADMIN_EMAIL` + `SEED_ADMIN_PASSWORD`, and clears login lockouts. Runs automatically on every container start. |
| `npm run db:backup` | `pg_dump` to `backups/` (needs the PostgreSQL client tools). |
| `npm run admin:reset -- --email you@example.com` | Create an admin or set a new password (prompted, or `ADMIN_NEW_PASSWORD`). |
| `npm run admin:unlock` | Clear the failed-login rate limit. |
| `npm run db:import-mysql` | One-time copy of the old MySQL data (see below). |

**Changing the schema:** add a new file such as `migrations/0002_add_invoice_notes.sql`. Never edit a
migration that has already been applied: the runner stores each file's checksum and stops if an
applied file changes.

Code uses `lib/db.js`: `query`, `queryOne`, `execute` with `?` placeholders, and
`withTransaction(async (tx) => ...)` for anything that must happen all-or-nothing (subscriptions,
payments, credits). Database errors are thrown, never swallowed.

## Moving production from MySQL to PostgreSQL (one time)

1. **Back up MySQL.** Example: `mysqldump --single-transaction edubari > mysql-backup.sql`.
2. In `.env`, add `PGUSER`, `PGPASSWORD` and `PGDATABASE`. Move the old `DB_*` values to the `MYSQL_*` variables.
3. Start PostgreSQL: `docker compose up -d db`.
4. **Dry run** (writes nothing). Read the report: row counts, data fixes, and any columns it could not place.
   ```bash
   docker compose run --rm web node scripts/migrate-mysql-to-postgres.js
   ```
5. **Import.** Everything goes in one transaction, and the script checks that row counts match before it commits.
   ```bash
   docker compose run --rm web node scripts/migrate-mysql-to-postgres.js --commit
   ```
6. `docker compose up -d --build web`. Then check the admin panel, `/check-subscription`, and one ERP `verify-domain` call.
7. Keep MySQL read-only for a while as a fallback. After that, delete the `MYSQL_*` lines from `.env`.

> `MYSQL_TIMEZONE` must match the time zone the old app wrote dates in. The default is UTC (`Z`), which is what the old Docker container used. If it ran on Bangladesh time, use `+06:00`.

The old MySQL schema and scripts are kept for reference in `legacy/mysql/`. Nothing runs them.
