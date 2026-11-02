#!/bin/sh
# Runs once, when the Postgres data volume is first initialised (docker-entrypoint-initdb.d).
# Creates the one application role the API, the worker and the migrations connect as
# (APP_DB_USER), makes it the owner of the database and its public schema, and gives it the
# work_mem docs/deployment.md asks for. The image's POSTGRES_USER stays the superuser, used only
# by an operator and by deploy/backup.sh through `docker compose exec`, never by the application.
#
# The app role is not a superuser: migrations need only ownership (btree_gist, the one extension
# they create, is a trusted extension since Postgres 13).
#
# No `set -eu`: without the executable bit (a Windows checkout) the entrypoint sources this file,
# and `set -u` would leak into it. The entrypoint's own `set -e` stops the init on any failure.
: "${APP_DB_USER:?APP_DB_USER is required}"
: "${APP_DB_PASSWORD:?APP_DB_PASSWORD is required}"

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v app_user="$APP_DB_USER" -v app_pw="$APP_DB_PASSWORD" -v db="$POSTGRES_DB" <<'SQL'
CREATE ROLE :"app_user" LOGIN PASSWORD :'app_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
ALTER DATABASE :"db" OWNER TO :"app_user";
ALTER SCHEMA public OWNER TO :"app_user";
ALTER ROLE :"app_user" SET work_mem = '32MB';
SQL
