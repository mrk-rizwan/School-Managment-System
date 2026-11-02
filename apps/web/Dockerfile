# syntax=docker/dockerfile:1.7
#
# ASMS web admin (Next.js standalone server). Build from the repository root:
#   docker build -f apps/web/Dockerfile -t asms-web .
#
# The /api/* rewrite to the API on 127.0.0.1:API_PORT is fixed at build time (next.config.ts), so
# API_PORT is a build argument and must equal the API container's API_PORT. At run time the
# container shares the API container's network namespace (deploy/docker-compose.prod.yml), because
# the API listens on loopback only (src/bootstrap.ts).
#
# No secret is read at build time or at run time: the web server holds none.

ARG NODE_IMAGE=node:24-alpine
ARG PNPM_VERSION=12.3.4

# ---------------------------------------------------------------- build
FROM ${NODE_IMAGE} AS build
ARG PNPM_VERSION
ARG API_PORT=3461
ENV CI=true PNPM_HOME=/pnpm PATH=/pnpm:$PATH NEXT_TELEMETRY_DISABLED=1 \
    npm_config_fetch_retries=5 npm_config_fetch_timeout=300000
RUN npm install --global --no-fund --no-audit "pnpm@${PNPM_VERSION}"
WORKDIR /repo
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
    pnpm install --frozen-lockfile --filter "@asms/web..."
COPY tsconfig.base.json ./
COPY packages/shared/ packages/shared/
COPY apps/web/ apps/web/
RUN pnpm --filter @asms/shared build \
 && API_PORT="${API_PORT}" pnpm --filter @asms/web build

# ---------------------------------------------------------------- runtime
FROM ${NODE_IMAGE} AS runtime
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3460 HOSTNAME=0.0.0.0
WORKDIR /app
# server.js and its traced node_modules; static assets beside it (standalone does not copy them).
COPY --from=build --chown=root:root /repo/apps/web/.next/standalone ./
COPY --from=build --chown=root:root /repo/apps/web/.next/static ./apps/web/.next/static
# Next writes its fetch/image cache under .next/cache at run time: the only writable path.
RUN mkdir -p apps/web/.next/cache && chown node:node apps/web/.next/cache
USER node
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3460)+'/login').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "apps/web/server.js"]
