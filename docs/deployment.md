# Deploying ASMS

Production requirements created by Phases 1-5 (Phase 4 added none). Each one is something the code assumes and
cannot enforce on its own. Sources: `docs/plans/phase-2-daily-operations.md` §3 and §9,
`docs/plans/contracts/slice-9.md`, `apps/api/src/config/env.ts`, `apps/api/src/bootstrap.ts`,
`apps/api/src/jobs/worker-host.ts`.

**Still assumptions, not decisions:** the host (a VPS in a region near Pakistan), Docker Compose as
the production runner, nginx or Caddy as the edge proxy, the S3 provider, and the backup schedule
and retention below. Each is marked where it appears.

## Processes

| Process | Command | Instances |
|---|---|---|
| API | `node dist/main.js` (after `nest build`; never `ts-node`) | any number; stateless |
| Worker | `node dist/worker.js` | **exactly one** |
| Web admin | Next.js production server | any number |
| WAHA | `docker compose --profile whatsapp up -d waha` | one, only if `waha` is enabled |
| Postgres, Redis, object storage | managed or self-hosted (assumption) | — |

Migrations: `prisma migrate deploy` only, never `migrate dev`, with a fresh verified backup before
any destructive one.

## Exactly one worker

The worker consumes every queue and owns every repeatable job; the HTTP process runs none
(`WORKER=1` is set only by `src/worker.ts`). Run one, and on deploy **stop the old worker before
starting the new one**, never overlap them:

- The `scheduled` queue runs with concurrency 1 on the assumption that it is the only consumer. The
  jobs (every entry of `SCHEDULES` in `src/jobs/worker-host.ts`: since Phase 3 also charge
  generation, the late-fee sweep, payroll preparation, fee reminders, the claim-image sweep,
  platform billing, billing notices and the school-metrics rollup; since Phase 5 also
  `contract-expiry-warn`, daily at 06:00 Asia/Karachi, and `support-session-expire`, every 5
  minutes) are written to run one at a time; a second worker would run two of them at once over the same rows.
- Every worker boot upserts the repeatable-job list (`SCHEDULES`). Two versions running side by
  side would keep rewriting each other's schedule.
- The claim model (R105: a processor's first statement is a scoped conditional
  `UPDATE … WHERE status = 'queued'`) means a duplicated *message* job sends nothing. That is a
  safety net against replays, not a licence to run two workers.
- Health: `GET http://127.0.0.1:${WORKER_HEALTH_PORT:-3002}/health` on the worker's own host,
  `200` when Postgres and Redis answer, else `503`. Alert a human on `503` and on failed jobs.

## Edge reverse proxy and client IP

Required before the first school goes live. The Next.js rewrite forwards a client-sent
`X-Forwarded-For` unchanged, and the API uses `trust proxy = 1`. So an edge proxy (nginx or Caddy,
assumption) in front of Next must **overwrite** the header with the connecting address:

```nginx
proxy_set_header X-Forwarded-For $remote_addr;   # not $proxy_add_x_forwarded_for
```

Without it, per-IP throttling, login lockout and the webhook failed-verification budget can be
bypassed with a forged header. **Verify on staging:** send `X-Forwarded-For: 203.0.113.9` and check
that the API logs the real address. The edge also terminates HTTPS and redirects HTTP to it.

Topology the code fixes: the API listens on `127.0.0.1:API_PORT` only (`bootstrap.ts`), and Next
rewrites `/api/*` to `http://127.0.0.1:API_PORT`. So Next and the API share one network namespace:
the same host, or the same container network namespace. Only the edge is public.

### Biometric device endpoint

Phase 5 (slice 44): a school's biometric device posts punches to `POST /api/v1/device-punches`
with the school's device token as a bearer token, through the edge over HTTPS like every other
request. The edge must pass the `Authorization` header through unchanged. The route is exempt
from the app-version floor (`MOBILE_MIN_APP_VERSION`; a device sends no `X-App-Version`). Its
per-IP failed-token lockout depends on the edge overwriting `X-Forwarded-For` as above: without
that, a forged header defeats it.

## Webhooks and the R172 edge allow-list

Mounted: `POST /api/v1/webhooks/waha` (HMAC-SHA512, `X-Webhook-Hmac`) and `GET`/`POST
/api/v1/webhooks/meta` (HMAC-SHA256, `X-Hub-Signature-256`). Both are signed, so they need no IP
allow-list; a provider left out of `WHATSAPP_PROVIDERS_ENABLED` answers `404`. Pass the raw body
through the edge unmodified (no body rewriting or re-encoding), or every signature fails.

R172's edge allow-list applies only to an **unsigned** delivery-report provider. Phase 2 has none:
Sendpk is pull-only and `POST /webhooks/sms` is not mounted (slice-9 §8.4). When a push-report SMS
provider is added and cannot sign, the edge must accept its webhook path only from that provider's
published addresses.

WAHA calls its webhook at `APP_URL` (`<APP_URL origin>/api/v1/webhooks/waha`), so it goes out and
back in through the edge. Its source address is the host's public egress address.

## WAHA

Only when `WHATSAPP_PROVIDERS_ENABLED` includes `waha` (it does when the variable is empty). The
`waha` service in `docker-compose.yml`, profile `whatsapp`, is the reference configuration:

- **No published port.** Two networks: `waha_private` (`internal: true`, no route off the host),
  which only WAHA, the **API container and the worker container** join (the API pairs sessions;
  the worker sends every message and runs the health sweep), and `waha_egress`, which only WAHA
  joins, for its outbound connections to WhatsApp and to `APP_URL`. Both use
  `WAHA_URL=http://waha:3000`.
  Anyone who can reach WAHA's port can read and send on every paired school's account.
  This means the API runs **in a container** on `waha_private` (with Next in its network
  namespace, see above). An API run directly on the host cannot reach WAHA. Publishing WAHA on
  `127.0.0.1` instead would open it to every process on the host; that is a decision to record, not
  a workaround.
- Dashboard, swagger, apps, debug endpoints and metrics off; log level `info` in JSON (`debug`
  prints message content); the pairing QR never printed to the console.
- Inbound media is never downloaded; the files folder is on a `/tmp` tmpfs (memory only) with a
  24-hour lifetime.
- Non-root (`1000:1000`), read-only root filesystem, image pinned by digest (WAHA 2026.9.2, WEBJS,
  amd64). An upgrade is a reviewed change: re-read WAHA's configuration page and recheck the
  webhook HMAC headers.
- `WAHA_API_KEY` random, at least 16 characters (the container refuses to start otherwise); the same
  value is in the API's environment. `WAHA_WEBHOOK_SECRET` stays in the API's environment only: the
  API sets it as each session's HMAC key when it creates the session. Do not also set
  `WHATSAPP_HOOK_URL`, which would deliver every event twice.
- **The session volume `waha_sessions`** holds each school's logged-in WhatsApp keys:
  - on **encrypted host storage** (an encrypted block device or LUKS volume, assumption);
  - **excluded from log shipping** and from any agent that collects files;
  - backed up, encrypted, with the database (below);
  - a fresh named volume is owned by root; before the first start, give it to uid 1000:
    `docker run --rm -v <project>_waha_sessions:/v alpine chown 1000:1000 /v`.
- The API's 5-minute `whatsapp-health-sweep` is the per-session health check: a session that is not
  `WORKING` turns `down`, routing falls back to SMS for that school, and one `whatsapp_session_down`
  email goes to `PLATFORM_ALERT_EMAIL`. The container's own health check (`/ping`) only says the
  process is up. A ban is not a crash: the session may still report `WORKING` while messages stop
  reaching `delivered`. Watch the per-school failure and no-report counts on
  `GET /platform/messaging/health` (assumption: no automatic alert on that yet).

**Open, not yet met:**

1. **Message store purge every 7 days** (plan §3). WAHA documents no environment variable for it.
   WEBJS keeps chat history in the browser profile inside `waha_sessions`. GOWS can turn local
   message storage off per session (`config.gows.storage.messages = false`), but that needs an
   engine decision and a change to `WahaDriver`'s session create.
2. **First start not yet proven.** The compose service validates (`docker compose config`) but has
   not been started. Running WEBJS's Chromium as uid 1000 on a read-only root needs a staging run;
   if it fails, the fix (extra tmpfs paths, GOWS) is a reviewed change, not dropping `read_only`
   or `user`.

## Object storage

One **private** bucket per environment (`S3_BUCKET`): no public read, no public listing, no
website hosting. The API has no presigned-URL method; it streams every document itself after its
capability and scope checks (R43), so the bucket never needs to be reachable by clients. In
production the API requests SSE-S3 on every object; also enforce default encryption on the bucket.
Turn on **versioning** (or a separate copy), because a database restore without the documents is
half a recovery. Locally this is MinIO (`docker-compose.yml`); the production provider is an
assumption.

## Database settings

Set `work_mem` to about **32 MB for the API's database role** (`ALTER ROLE <api_role> SET
work_mem = '32MB'`, applied to new connections), not server-wide. It keeps the whole-school
attendance percentage report's sort in memory; at the 4 MB default it can spill to disk on a
3,000-student school. Migrations (`prisma migrate deploy`) add every index the queries need; there
is no manual index step.

## Environment

The API validates its environment at boot and refuses to start on a missing or malformed key. In
production (`NODE_ENV=production`), in addition to the always-required keys in `.env.example`:

| `WHATSAPP_PROVIDERS_ENABLED` | Also required |
|---|---|
| empty or unset (means both) | `WAHA_URL`, `WAHA_API_KEY`, `WAHA_WEBHOOK_SECRET`, `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN` |
| `waha` | `WAHA_URL`, `WAHA_API_KEY`, `WAHA_WEBHOOK_SECRET` |
| `cloud_api` | `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN` |

Every value: `FCM_SERVICE_ACCOUNT_JSON`, `SMS_API_KEY`, `SMS_SENDER_ID`, `PLATFORM_ALERT_EMAIL`,
and **`MOBILE_MIN_APP_VERSION`** (for example `1.0.0`; requests from older apps get
`426 UPGRADE_REQUIRED`). There is no log-driver fallback in production (R112).

Phase 5 added no environment variable. The support-session length is the platform setting
`support_session_hours`, a column of the one-row `platform_settings` table (default 4, between
1 and 24), not an environment variable.

Secrets live only in the deployment environment: not in the repository, not in an image, not on a
laptop. Development, staging and production have separate databases, Redis, buckets and
credentials; development never points at production data. Remove `PLATFORM_ADMIN_PASSWORD` from
the server once the seed has run.

## Before the first platform billing run

No price tiers are seeded (Phase 3 R219). Until the platform admin enters the student-count bands
with their monthly price and SMS allowance (`POST /platform/plans`, the platform console's plans
screen), the monthly run on the 1st skips every school and emails `billing_tier_missing` to
`PLATFORM_ALERT_EMAIL`. Enter the tiers before the first 1st of the month in production.

## Backups

The schedule and retention below are a **proposal** until the owner confirms them.

- **Postgres:** `pg_dump` daily at 02:00 Asia/Karachi, encrypted, stored off the application server
  (a bucket in another account or region), 30 days retained. Up to 24 hours of data is at risk.
- **WAHA session volume:** archived encrypted with the same schedule and destination. Losing it
  means every school re-scans a QR code, not data loss.
- **Document bucket:** versioning or replication, as above.
- **Restore is tested monthly:** restore into a scratch database and compare row counts with
  production. An untested backup is not a backup.

Implemented by `deploy/backup.sh` (cron, age-encrypted to a key held off the server, rclone to
the off-site bucket, documents through an rclone `crypt` remote with a dated archive of every
overwritten or deleted object) and `deploy/restore-rehearsal.sh`; see "First deployment". The
backup also needs the secrets kept off the server (step 3 there), or a restore cannot be read.

## First deployment

Provider-agnostic: one Linux VPS running Docker (host, region and size are the owner's choice,
still an assumption). Files: `apps/api/Dockerfile` (the API and worker image, plus the `tools`
target for migrate and seed), `apps/web/Dockerfile`, `deploy/docker-compose.prod.yml`,
`deploy/Caddyfile`, `deploy/postgres-init/`, `deploy/minio-setup.sh`, `deploy/backup.sh`,
`deploy/restore-rehearsal.sh`, and the templates `deploy/.env.production.example` and
`deploy/.env.backup.example`. Every command runs from the checkout on the server, with:

```sh
dc() { docker compose --env-file deploy/.env.production -f deploy/docker-compose.prod.yml "$@"; }
```

How the stack meets the requirements above. Only Caddy publishes ports (80, 443); it overwrites
`X-Forwarded-For` (`header_up X-Forwarded-For {remote_host}`) and adds only HSTS and
`Permissions-Policy`, leaving the app's CSP and frame headers alone. `web` runs in the API
container's network namespace (`network_mode: service:api`), because the API listens on loopback
and the `/api/*` rewrite targets `127.0.0.1:API_PORT`; the rewrite is fixed at `next build`, so the
web image's `API_PORT` build argument must equal the runtime `API_PORT`. Postgres, Redis and MinIO
sit on an internal network. The application connects as a non-superuser role that owns the
database (`postgres-init/01-app-role.sh`, which also sets `work_mem`); the image's superuser is for
operators and backups only. The API, worker and web run as uid 1000 on a read-only root
filesystem, and no image contains a secret.

### 1. Provision (owner)

- A VPS (assumption: Ubuntu 24.04 LTS, 4 GB RAM, 2 vCPU, 80 GB disk) with Docker's data on an
  encrypted volume (the database and the WAHA sessions live there), SSH keys only, automatic
  security updates, and `timedatectl set-timezone Asia/Karachi` (the backup cron hour). Firewall:
  22, 80 and 443 only. Docker publishes past ufw, so the stack publishes nothing else; MinIO binds
  127.0.0.1.
- An A record for the domain. A deploy user in the `docker` group. Packages: Docker Engine with
  the compose plugin, `git`, `age`, `rclone`, `curl`.
- The repository cloned to `/srv/asms` with a read-only deploy key.
- An off-site bucket in another account or region for backups, an SMTP provider, the messaging
  accounts (G5). With an external S3 provider instead of MinIO: a private bucket with default
  encryption and versioning, and a key scoped to it.

### 2. Build the images

On the server until CI pushes to a registry (CI's `images` job only proves they build):

```sh
TAG=$(git rev-parse --short HEAD)
docker build -f apps/api/Dockerfile -t asms-api:$TAG .
docker build -f apps/api/Dockerfile --target tools -t asms-api-tools:$TAG .
docker build -f apps/web/Dockerfile --build-arg API_PORT=3461 -t asms-web:$TAG .
```

Keep the previous two tags' images on the host: they are the rollback.

### 3. Environment

`cp deploy/.env.production.example deploy/.env.production`, `chmod 600` it, fill every value (the
generation commands are in the file) and set `ASMS_TAG`. Store every secret in the owner's
password manager too: without `IDENTITY_HASH_KEY`, `FIELD_ENCRYPTION_KEYS`, `PASSWORD_PEPPER` and
`MINIO_KMS_SECRET_KEY` a restored backup cannot be read. `dc config -q` must pass (a blank
required key fails by name); the API and worker validate everything again at boot. Do the same
for `deploy/.env.backup` and generate the backup key pair off the server (`age-keygen`).

### 4. Data services and storage

```sh
dc --profile minio up -d postgres redis minio    # without minio when S3 is external
set -a; . deploy/.env.production; . deploy/.env.backup; set +a
dc exec -T -e S3_BUCKET -e S3_ACCESS_KEY_ID -e S3_SECRET_ACCESS_KEY \
  -e BACKUP_S3_ACCESS_KEY_ID -e BACKUP_S3_SECRET_ACCESS_KEY minio sh -s < deploy/minio-setup.sh
```

`minio-setup.sh` creates the private bucket with SSE-S3 default encryption, an application user
limited to that bucket and a read-only backup user. Single-drive MinIO cannot version a bucket;
the nightly encrypted copy is the second copy instead. With WhatsApp through WAHA, chown its
volume once (see WAHA above; the volume is `asms_waha_sessions`).

### 5. Migrate

```sh
dc run --rm migrate          # prisma migrate deploy, as the application role
```

Never part of a service's start. On every later deploy run `deploy/backup.sh` first, and before a
destructive migration also rehearse the restore of that backup.

### 6. Seed the platform admin

The credentials come from the operator's shell and are never written to a file:

```sh
read -r PLATFORM_ADMIN_EMAIL; read -rs PLATFORM_ADMIN_PASSWORD
export PLATFORM_ADMIN_EMAIL PLATFORM_ADMIN_PASSWORD
dc run --rm -e PLATFORM_ADMIN_EMAIL -e PLATFORM_ADMIN_PASSWORD seed   # prints created or exists
unset PLATFORM_ADMIN_EMAIL PLATFORM_ADMIN_PASSWORD
```

Sign in at once, enrol the authenticator, change the password, then enter the price tiers
("Before the first platform billing run").

### 7. Start and smoke-check

```sh
dc up -d                     # plus --profile minio / --profile whatsapp as used
dc ps                        # every service healthy
```

| Check | Expect |
|---|---|
| `curl -sI http://$DOMAIN/login` | a redirect to `https://` |
| `curl -s https://$DOMAIN/api/v1/health` | `{"status":"ok"}` |
| `curl -sI https://$DOMAIN/login` | `200`; one `content-security-policy` (the app's, with a nonce); `strict-transport-security`; no `server` |
| `dc ps -q worker \| wc -l` | `1` |
| **Client IP:** `curl -s -H 'X-Forwarded-For: 203.0.113.9' https://$DOMAIN/api/v1/health` from outside the VPS, then `dc logs api --since 1m` | the logged `x-forwarded-for` is your real public address: never `203.0.113.9`, and never a `172.x` Docker gateway (that would mean every client shares one rate-limit key; it happens to IPv6 clients when the `front` network has no IPv6, so then either drop the AAAA record or enable IPv6 on `front`) |
| Platform console: create a staging school, upload a student document, open it | stored and streamed back (bucket, user policy and SSE work) |
| `deploy/backup.sh` by hand, then the restore rehearsal below | `PASS` |

Then install the cron line from the top of `deploy/backup.sh`.

### Routine deploy

1. `deploy/backup.sh` (a fresh backup); the rehearsal too if a migration is destructive.
2. Build the new tag (step 2); set `ASMS_TAG`; note the old one.
3. `dc run --rm migrate`.
4. `dc up -d api worker && dc up -d --force-recreate --no-deps web`. Compose stops the old worker
   before starting the new one, after its `stop_grace_period` lets in-flight jobs drain. **Web is
   always force-recreated after any change to `api`**, even an environment-only one: it lives in
   the API container's network namespace, Compose does not recreate it when `api` is recreated,
   and the edge then answers `502` (verified; web's health check, which goes through the `/api`
   rewrite, turns `unhealthy`).
5. The smoke checks above.

### Rollback

- **Code only, or an additive migration** (the normal case under expand and contract): set
  `ASMS_TAG` back and run step 4 of the routine deploy. Migrations are never reversed by hand; the
  previous code runs against the expanded schema.
- **A migration or release damaged data:** stop writes (`dc stop web api worker`), keep the
  damaged database, restore the pre-deploy dump into a fresh one. The age private key stays off
  the server, so stream from the restore machine:

  ```sh
  # on the server: rename the damaged database (never drop it) and create an empty one
  dc exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d postgres -c "ALTER DATABASE \"$POSTGRES_DB\" RENAME TO asms_damaged" && createdb -U "$POSTGRES_USER" -O "$APP_DB_USER" "$POSTGRES_DB"'
  # on the restore machine
  age -d -i asms-backup.key asms-db-STAMP.dump.age | ssh deploy@HOST 'cd /srv/asms && docker compose --env-file deploy/.env.production -f deploy/docker-compose.prod.yml exec -T postgres sh -c "pg_restore -U \"\$POSTGRES_USER\" -d \"\$POSTGRES_DB\" --exit-on-error"'
  ```

  Set `ASMS_TAG` to the release matching the dump's latest migration, `dc up -d`, smoke-check.
  **Everything written after the dump is lost** (up to 24 hours under the proposed schedule): tell
  the schools what to re-enter. Missing documents: `rclone copy docscrypt:docs/current` to a
  write-capable remote for the bucket.

### Restore rehearsal (monthly, and before a destructive migration)

On a machine that holds the age private key, never the server:

```sh
rclone copy offsite:asms-backups/production/db/<date> ./rehearsal
deploy/restore-rehearsal.sh ./rehearsal/asms-db-<stamp>.dump.age ./rehearsal/asms-db-<stamp>.counts.age asms-backup.key
```

It restores into a throwaway Postgres container with no network and compares every table's row
count with the counts `backup.sh` took around the dump; it prints `PASS` or the differing tables,
never row data. Once a quarter also restore one document from `docscrypt:docs/current` and open
it. Record each rehearsal (date, dump, duration, result) in the ops log; a failure is an incident.

### Not automated yet (rest of G4)

Log shipping off the host (Caddy, the API and the worker log JSON to stdout; Docker keeps 100 MB
per container), an external uptime monitor on `https://$DOMAIN/api/v1/health` that pages a human,
an alert when the worker turns `unhealthy` (its health endpoint is loopback only, so watch
`docker inspect`), failed-job and queue-depth alerting, error tracking, a registry, and a staging
deploy from CI.
