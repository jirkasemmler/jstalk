# syntax=docker/dockerfile:1
# Control center image: static build served by Caddy, config written at container start.
# Build from the repository root: docker build -f docker/control-center.Dockerfile .

FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY . .
# --ignore-scripts: no dependency needs its install script (see allowScripts in package.json), and
# better-sqlite3 ships prebuilt binaries. There is no Python or compiler here to build it.
RUN npm ci --ignore-scripts
RUN npm run build -w apps/control-center

FROM caddy:2.10-alpine AS runtime
ENV XDG_DATA_HOME=/tmp/caddy/data XDG_CONFIG_HOME=/tmp/caddy/config
RUN addgroup -g 1000 app && adduser -D -u 1000 -G app app \
 && mkdir -p /srv && chown app:app /srv
COPY --from=build --chown=app:app /app/apps/control-center/dist/ /srv/
COPY docker/control-center.Caddyfile /etc/caddy/Caddyfile
COPY --chmod=0755 docker/control-center-entrypoint.sh /usr/local/bin/control-center-entrypoint.sh
USER app
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/control-center-entrypoint.sh"]
