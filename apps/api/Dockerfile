# syntax=docker/dockerfile:1.7
#
# ASMS API and worker: one image, two commands (docs/deployment.md).
#   API      node dist/main.js     (the default CMD)
#   worker   node dist/worker.js   (exactly one replica)
# The `tools` target is the one-shot migrate and seed image: `prisma migrate deploy` and the
# platform-admin seed run from it, never from the API's start.
#
# Build from the repository root:
#   docker build -f apps/api/Dockerfile -t asms-api .
#   docker build -f apps/api/Dockerfile --target tools -t asms-api-tools .
#
# No secret is read at build time. `prisma generate` needs no database.

ARG NODE_IMAGE=node:24-alpine
ARG PNPM_VERSION=12.3.4

# ---------------------------------------------------------------- base: node + pnpm
FROM ${NODE_IMAGE} AS base
ARG PNPM_VERSION
ENV CI=true PNPM_HOME=/pnpm PATH=/pnpm:$PATH \
    npm_config_fetch_retries=5 npm_config_fetch_timeout=300000
RUN npm install --global --no-fund --no-audit "pnpm@${PNPM_VERSION}"
WORKDIR /repo
# Workspace manifests only, so the dependency layers are cached until a manifest changes.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/

# ---------------------------------------------------------------- build: compile shared + api
FROM base AS build
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter "@asms/api..."
COPY tsconfig.base.json ./
COPY packages/shared/ packages/shared/
COPY apps/api/ apps/api/
RUN pnpm --filter @asms/shared build \
 && pnpm --filter @asms/api exec prisma generate \
 && pnpm --filter @asms/api build

# ---------------------------------------------------------------- tools: migrate and seed (one-shot)
# Full dev dependencies (the prisma CLI, ts-node) and the migrations. Never a long-running service.
#   migrate: node_modules/.bin/prisma migrate deploy        (the default CMD)
#   seed:    node_modules/.bin/ts-node scripts/seed-platform-admin.ts
FROM build AS tools
WORKDIR /repo/apps/api
ENV NODE_ENV=production
USER node
CMD ["node_modules/.bin/prisma", "migrate", "deploy"]

# ---------------------------------------------------------------- prod-deps: runtime dependencies only
# The bind mount from `build` only orders this stage after it, so the install below finds every
# package in the shared store cache instead of downloading it a second time.
FROM base AS prod-deps
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    --mount=type=bind,from=build,source=/repo/package.json,target=/tmp/after-build.json \
    pnpm install --frozen-lockfile --prefer-offline --prod --filter "@asms/api..."

# ---------------------------------------------------------------- runtime: API and worker
FROM ${NODE_IMAGE} AS runtime
ENV NODE_ENV=production
WORKDIR /repo
# pnpm's node_modules are symlinks into /repo/node_modules/.pnpm: keep the same layout.
COPY --from=prod-deps --chown=root:root /repo /repo
COPY --from=build --chown=root:root /repo/packages/shared/dist packages/shared/dist
COPY --from=build --chown=root:root /repo/apps/api/dist apps/api/dist
WORKDIR /repo/apps/api
# Root owns every file; the process runs as `node` (uid 1000) and cannot rewrite its own code.
USER node
# Liveness of the API (no database call; src/modules/health). The worker overrides this in
# compose with its own endpoint on WORKER_HEALTH_PORT.
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.API_PORT||3461)+'/api/v1/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "dist/main.js"]
