# ARTEX on Render with Neon PostgreSQL

This deployment definition is for a **free-tier evaluation**, not production. The
full ARTEX Docker image includes the web UI, Go API, PostgreSQL client support,
and security-tool runtime. Render's free web service has 512 MB RAM and an
ephemeral filesystem; it can sleep after 15 minutes without traffic and may
restart. Files under /tmp (including task files, transcripts, and generated JWT
keys) are not durable. Do not store important task evidence or credentials in
this free deployment.

## Required secrets

Set these in the Render service environment, never in Git:

- `ARTEX_PG_DSN`: a Neon PostgreSQL connection URL with TLS, for example
  `postgresql://ROLE:PASSWORD@HOST/DB?sslmode=require`.
- `ARTEX_SECRET_KEY`: a stable 32-byte key encoded as base64 or hex. Generate
  it locally with `openssl rand -base64 32`. Keep it private and back it up.
  Changing or losing it can make encrypted secrets already stored in the
  database unreadable.

Do not commit either value to this repository or paste them into chat.

## Neon connection mode

Use the **direct (non-pooled) Neon connection string** for `ARTEX_PG_DSN`.
ARTEX startup takes a PostgreSQL session-level advisory lock while applying
its embedded schema and numbered migrations. Transaction-pooling proxies do
not guarantee session affinity, so do not use Neon's pooled endpoint for this
startup path.

Keep `sslmode=require` in the connection URL. Do not change the existing
ARTEX PostgreSQL schema or migrations to fit a hosting provider.

## Render runtime notes

- The container listens on port 10000 for Render's web-service router.
- The PostgreSQL connection is read by ARTEX's existing
  `ARTEX_PG_DSN` configuration path; no new database driver or schema is added.
- Runtime task files and JWT keys are directed to `/tmp` because free Render
  services cannot attach persistent disks. This is a test-only compromise.
- Render free instances have 512 MB RAM, sleep after 15 minutes idle, and
  ephemeral local storage. The full ARTEX toolchain may exceed the free
  instance's memory budget or fail platform isolation checks. Verify startup
  logs and the health endpoint before treating this as usable.
- Use ARTEX only against systems you own or are explicitly authorized to test.

## First deployment checklist

1. Create a Neon project and database in the Neon console.
2. Copy the **direct** connection string (pooling off).
3. In Render, create/sync this Blueprint and enter `ARTEX_PG_DSN`.
4. Generate a stable `ARTEX_SECRET_KEY` with `openssl rand -base64 32` and
   enter it as a secret environment value.
5. Confirm the Render service uses the Free plan before applying the Blueprint.
6. Inspect deploy logs and verify `/api/health`.
7. Back up the database and the secret key. A Neon database backup does not
   replace a copy of the encryption key.

No database credentials, API keys, or generated secrets belong in Git.
