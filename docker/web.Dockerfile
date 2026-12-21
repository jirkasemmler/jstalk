# syntax=docker/dockerfile:1
# Web image: Next.js standalone server plus the migration and seed bundles.
# Build from the repository root: docker build -f docker/web.Dockerfile .

FROM node:24-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY . .
# --ignore-scripts: better-sqlite3 ships prebuilt binaries but the lockfile lacks its gypfile:false
# flag, so a plain npm ci would try to compile it with node-gyp (no Python or compiler here).
RUN npm ci --ignore-scripts
RUN npm run build -w apps/web
# The foundation's own entry points, bundled so the runtime needs no tsx and no dev dependencies.
RUN npx --yes esbuild@0.25.12 apps/web/src/server/db/migrate-cli.ts \
      --bundle --platform=node --format=esm --external:better-sqlite3 \
      --banner:js="import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" \
      --outfile=/app/scripts/migrate.mjs \
 && npx --yes esbuild@0.25.12 apps/web/src/server/seed/cli.ts \
      --bundle --platform=node --format=esm --external:better-sqlite3 \
      --banner:js="import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" \
      --outfile=/app/scripts/seed.mjs \
 && mkdir -p /app/scripts/migrations apps/web/public \
 && cp -r apps/web/src/server/db/migrations/. /app/scripts/migrations/ \
 && test -f /app/scripts/migrations/meta/_journal.json \
 && ls /app/scripts/migrations/*.sql

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=build --chown=node:node /app/apps/web/public ./apps/web/public
COPY --from=build --chown=node:node /app/scripts ./scripts
COPY --chown=node:node docker/web-entrypoint.sh /usr/local/bin/web-entrypoint.sh
RUN mkdir -p /data && chown node:node /data && chmod +x /usr/local/bin/web-entrypoint.sh
USER node
EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/web-entrypoint.sh"]
