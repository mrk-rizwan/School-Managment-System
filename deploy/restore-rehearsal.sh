#!/usr/bin/env bash
# Restore rehearsal (docs/deployment.md, "Restore rehearsal"): proves a backup restores, on a
# machine that holds the age PRIVATE key (never the production server). Restores one encrypted
# dump into a throwaway Postgres container with no network, counts every table's rows, and compares
# them with the counts recorded at backup time. Prints table names and numbers only, never row data.
#
#   deploy/restore-rehearsal.sh <asms-db-STAMP.dump.age> <asms-db-STAMP.counts.age> <age-identity-file>
#
# Fetch the pair first, e.g.
#   rclone copy offsite:asms-backups/production/db/2026-11-01 ./rehearsal
# Exit 0: restored and every count matches. Exit 1: anything else. Requires docker and age.
set -Eeuo pipefail
umask 077

[ $# -eq 3 ] || { sed -n '2,12p' "$0"; exit 2; }
dump="$1" counts="$2" identity="$3"
for f in "$dump" "$counts" "$identity"; do [ -r "$f" ] || { echo "cannot read $f" >&2; exit 2; }; done

image="postgres:16-alpine"   # same major version as production
name="asms-restore-$$"
work="$(mktemp -d)"
cleanup() { docker rm -f "$name" >/dev/null 2>&1 || true; rm -rf "$work"; }
trap cleanup EXIT

# Must stay identical to COUNTS_SQL in backup.sh.
COUNTS_SQL="select table_name || '|' || (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', table_schema, table_name), false, true, '')))[1]::text from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' order by 1"

echo "starting scratch Postgres ($image, no network)"
docker run -d --name "$name" --network none -e POSTGRES_HOST_AUTH_METHOD=trust "$image" >/dev/null
for _ in $(seq 1 60); do
  docker exec "$name" pg_isready -U postgres -q 2>/dev/null && break
  sleep 1
done
docker exec "$name" pg_isready -U postgres -q
docker exec "$name" createdb -U postgres asms_restore

echo "restoring"
start=$(date +%s)
# --no-owner/--no-privileges: the scratch server has no asms_app role. --exit-on-error: a partial
# restore is a failed rehearsal.
age -d -i "$identity" "$dump" \
  | docker exec -i "$name" pg_restore -U postgres -d asms_restore --no-owner --no-privileges --exit-on-error
echo "restored in $(( $(date +%s) - start )) s"

docker exec "$name" psql -U postgres -d asms_restore -XAtq -v ON_ERROR_STOP=1 -c "$COUNTS_SQL" | LC_ALL=C sort > "$work/restored"
age -d -i "$identity" "$counts" | LC_ALL=C sort > "$work/expected"

tables=$(wc -l < "$work/restored")
latest=$(docker exec "$name" psql -U postgres -d asms_restore -XAtq \
  -c "select migration_name from _prisma_migrations where finished_at is not null order by migration_name desc limit 1")
echo "tables: $tables   latest migration: $latest"

# expected: table|before|after (counted around the dump); restored: table|count. A table passes
# when its restored count lies between before and after; a table missing on either side fails.
if LC_ALL=C join -t '|' -a 1 -a 2 -e MISSING -o 0,1.2,1.3,2.2 "$work/expected" "$work/restored" | awk -F'|' '
  { lo = ($2 < $3) ? $2 : $3; hi = ($2 < $3) ? $3 : $2 }
  $2 == "MISSING" || $4 == "MISSING" || $4 + 0 < lo + 0 || $4 + 0 > hi + 0 {
    printf "  %-45s backup %s..%s  restored %s\n", $1, $2, $3, $4; bad = 1 }
  END { exit bad }'; then
  echo "PASS: all $tables tables restored with the row counts recorded at backup time"
else
  echo "FAIL: the tables above differ"
  exit 1
fi
