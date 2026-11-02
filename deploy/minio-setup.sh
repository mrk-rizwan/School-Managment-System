#!/bin/sh
# One-time (and idempotent) setup of the self-hosted MinIO bucket. Runs INSIDE the minio container,
# which ships `mc`; the root credentials are already in its environment:
#
#   set -a; . deploy/.env.production; set +a
#   docker compose --env-file deploy/.env.production -f deploy/docker-compose.prod.yml \
#     exec -T -e S3_BUCKET -e S3_ACCESS_KEY_ID -e S3_SECRET_ACCESS_KEY \
#     -e BACKUP_S3_ACCESS_KEY_ID -e BACKUP_S3_SECRET_ACCESS_KEY minio sh -s < deploy/minio-setup.sh
#
# Creates: the private bucket with SSE-S3 default encryption (in production the API only checks
# that the bucket exists, src/common/storage/object-storage.ts); the application user, limited to
# that bucket; and a read-only backup user for deploy/backup.sh. Never prints a secret.
#
# Single-drive MinIO does not support bucket versioning. The document copy docs/deployment.md
# requires is deploy/backup.sh's nightly sync to a second location instead.
set -eu
: "${S3_BUCKET:?}" "${S3_ACCESS_KEY_ID:?}" "${S3_SECRET_ACCESS_KEY:?}"
: "${BACKUP_S3_ACCESS_KEY_ID:?}" "${BACKUP_S3_SECRET_ACCESS_KEY:?}"

export MC_CONFIG_DIR=/tmp/mc-setup
trap 'rm -rf "$MC_CONFIG_DIR" /tmp/asms-app.json /tmp/asms-backup.json' EXIT

mc alias set local http://127.0.0.1:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" >/dev/null
mc mb --ignore-existing "local/$S3_BUCKET"
mc anonymous set none "local/$S3_BUCKET"
mc encrypt set sse-s3 "local/$S3_BUCKET"

cat > /tmp/asms-app.json <<JSON
{"Version":"2012-10-17","Statement":[
 {"Effect":"Allow","Action":["s3:GetBucketLocation","s3:ListBucket"],"Resource":["arn:aws:s3:::$S3_BUCKET"]},
 {"Effect":"Allow","Action":["s3:GetObject","s3:PutObject","s3:DeleteObject"],"Resource":["arn:aws:s3:::$S3_BUCKET/*"]}
]}
JSON
cat > /tmp/asms-backup.json <<JSON
{"Version":"2012-10-17","Statement":[
 {"Effect":"Allow","Action":["s3:GetBucketLocation","s3:ListBucket"],"Resource":["arn:aws:s3:::$S3_BUCKET"]},
 {"Effect":"Allow","Action":["s3:GetObject"],"Resource":["arn:aws:s3:::$S3_BUCKET/*"]}
]}
JSON

mc admin policy create local asms-app /tmp/asms-app.json
mc admin policy create local asms-backup /tmp/asms-backup.json
mc admin user add local "$S3_ACCESS_KEY_ID" "$S3_SECRET_ACCESS_KEY" >/dev/null
mc admin user add local "$BACKUP_S3_ACCESS_KEY_ID" "$BACKUP_S3_SECRET_ACCESS_KEY" >/dev/null
# attach fails when the policy is already attached (a re-run); the check below is what counts.
mc admin policy attach local asms-app --user "$S3_ACCESS_KEY_ID" >/dev/null 2>&1 || true
mc admin policy attach local asms-backup --user "$BACKUP_S3_ACCESS_KEY_ID" >/dev/null 2>&1 || true
# No grep in the image: match with case.
case "$(mc admin user info local "$S3_ACCESS_KEY_ID")" in
  *asms-app*) ;;
  *) echo "minio-setup: app user has no asms-app policy" >&2; exit 1 ;;
esac
case "$(mc admin user info local "$BACKUP_S3_ACCESS_KEY_ID")" in
  *asms-backup*) ;;
  *) echo "minio-setup: backup user has no asms-backup policy" >&2; exit 1 ;;
esac
echo "minio-setup: bucket $S3_BUCKET private, SSE-S3 on, app and backup users ready"
