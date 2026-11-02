#!/usr/bin/env bash
# Nightly ASMS backup (docs/deployment.md, "Backups"). Run from the repository checkout on the
# server, by cron, as the deploy user (a member of the docker group):
#
#   0 2 * * *  cd /srv/asms && deploy/backup.sh >> /var/log/asms-backup.log 2>&1
#
# The server's clock is Asia/Karachi (or adjust the hour). What it does, each step failing loudly:
#   1. pg_dump (custom format) of the whole database through `docker compose exec`, streamed
#      straight into `age` (public-key encryption: this server can write backups but cannot read
#      them; the private key lives off the server), plus the row count of every table, also
#      encrypted, for the restore rehearsal (deploy/restore-rehearsal.sh) to compare against.
#   2. Uploads both to BACKUP_REMOTE (another account or region) with rclone.
#   3. Syncs the document bucket to DOCS_BACKUP_REMOTE, an rclone `crypt` remote, keeping every
#      overwritten or deleted object in a dated archive folder.
#   4. Archives the WAHA session volume (if it exists), encrypted like the dump.
#   5. Prunes anything older than RETENTION_DAYS, then pings HEALTHCHECK_URL if set, so a missed or
#      failed night alerts a human (a dead-man's switch: the alert is the ping NOT arriving).
#
# Configuration: deploy/.env.backup (gitignored; template deploy/.env.backup.example). It holds
# only backup credentials; the application never sees them. Host requirements: bash, docker with
# the compose plugin, age, rclone, curl, flock, GNU date.
set -Eeuo pipefail
umask 077

here="$(cd "$(dirname "$0")" && pwd)"
config="${ASMS_BACKUP_ENV:-$here/.env.backup}"
[ -r "$config" ] || { echo "backup: $config not found" >&2; exit 2; }
set -a
# shellcheck disable=SC1090
. "$config"
set +a

: "${COMPOSE_ENV_FILE:=$here/.env.production}"
: "${AGE_RECIPIENT:?set AGE_RECIPIENT (age public key) in .env.backup}"
: "${BACKUP_REMOTE:?set BACKUP_REMOTE, e.g. offsite:asms-backups/production}"
: "${DOCS_SOURCE:?set DOCS_SOURCE, e.g. docs:asms-documents}"
: "${DOCS_BACKUP_REMOTE:?set DOCS_BACKUP_REMOTE, an rclone crypt remote}"
: "${RETENTION_DAYS:=30}"
: "${WAHA_VOLUME:=asms_waha_sessions}"

log() { printf '%s backup: %s\n' "$(date -u +%FT%TZ)" "$*"; }
fail() { log "FAILED: $*"; [ -n "${HEALTHCHECK_URL:-}" ] && curl -fsS -m 10 --retry 3 "$HEALTHCHECK_URL/fail" >/dev/null || true; exit 1; }
trap 'fail "line $LINENO"' ERR

# Documents are children's identity documents: the destination must encrypt them.
docs_remote_name="${DOCS_BACKUP_REMOTE%%:*}"
docs_type_var="RCLONE_CONFIG_$(printf '%s' "$docs_remote_name" | tr '[:lower:]-' '[:upper:]_')_TYPE"
[ "${!docs_type_var:-}" = "crypt" ] || fail "DOCS_BACKUP_REMOTE must be an rclone crypt remote ($docs_type_var=crypt)"

exec 9>"${TMPDIR:-/tmp}/asms-backup.lock"
flock -n 9 || { log "another backup is running; exiting"; exit 0; }

dc() { docker compose --env-file "$COMPOSE_ENV_FILE" -f "$here/docker-compose.prod.yml" "$@"; }
stamp="$(date -u +%Y-%m-%dT%H%MZ)"
day="$(date -u +%F)"
work="$(mktemp -d "${TMPDIR:-/tmp}/asms-backup.XXXXXX")"
trap 'rm -rf "$work"' EXIT

# Every table's exact row count, as name|count lines. Shared with restore-rehearsal.sh.
COUNTS_SQL="select table_name || '|' || (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', table_schema, table_name), false, true, '')))[1]::text from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1"

# ---------------------------------------------------------------- 1. database
counts() {
  dc exec -T postgres sh -c 'exec psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -XAtq -v ON_ERROR_STOP=1 -c "$0"' "$COUNTS_SQL"
}
log "dumping database"
# Counted just before and just after the dump: the dump's snapshot lies between the two, so the
# rehearsal accepts a restored count in that range (a job may write during the dump).
counts | LC_ALL=C sort > "$work/before"
dc exec -T postgres sh -c 'exec pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom --compress=6' \
  | age -r "$AGE_RECIPIENT" -o "$work/asms-db-$stamp.dump.age"
counts | LC_ALL=C sort > "$work/after"
# table|before|after
LC_ALL=C join -t '|' "$work/before" "$work/after" | age -r "$AGE_RECIPIENT" -o "$work/asms-db-$stamp.counts.age"
rm -f "$work/before" "$work/after"
# An empty or truncated dump encrypts to a small file: refuse anything under 1 KB.
[ "$(stat -c %s "$work/asms-db-$stamp.dump.age")" -gt 1024 ] || fail "dump is suspiciously small"

log "uploading database dump"
rclone copy --no-traverse "$work" "$BACKUP_REMOTE/db/$day"

# ---------------------------------------------------------------- 2. documents
log "syncing documents"
rclone sync "$DOCS_SOURCE" "$DOCS_BACKUP_REMOTE/current" \
  --backup-dir "$DOCS_BACKUP_REMOTE/archive/$day" --fast-list --checksum

# ---------------------------------------------------------------- 3. WAHA sessions
if docker volume inspect "$WAHA_VOLUME" >/dev/null 2>&1; then
  log "archiving WhatsApp sessions"
  # postgres:16-alpine is already on the host and has tar; no network, read-only mount.
  docker run --rm --network none -v "$WAHA_VOLUME:/v:ro" postgres:16-alpine tar -C /v -czf - . \
    | age -r "$AGE_RECIPIENT" -o "$work/asms-waha-$stamp.tar.gz.age"
  rclone copyto "$work/asms-waha-$stamp.tar.gz.age" "$BACKUP_REMOTE/waha/$day/asms-waha-$stamp.tar.gz.age"
fi

# ---------------------------------------------------------------- 4. retention
if [ "${PRUNE_WITH_RCLONE:-true}" = "true" ]; then
  cutoff="$(date -u -d "-$RETENTION_DAYS days" +%F)"
  log "pruning backups dated before $cutoff"
  for area in "$BACKUP_REMOTE/db" "$BACKUP_REMOTE/waha" "$DOCS_BACKUP_REMOTE/archive"; do
    # An area that does not exist yet (no WAHA, no archived document) has nothing to prune.
    dirs="$(rclone lsf --dirs-only "$area" 2>/dev/null)" || continue
    while IFS= read -r dir; do
      dir="${dir%/}"
      [[ "$dir" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || continue
      if [[ "$dir" < "$cutoff" ]]; then log "pruning $area/$dir"; rclone purge "$area/$dir"; fi
    done <<< "$dirs"
  done
fi

log "done ($stamp)"
[ -n "${HEALTHCHECK_URL:-}" ] && curl -fsS -m 10 --retry 3 "$HEALTHCHECK_URL" >/dev/null
exit 0
