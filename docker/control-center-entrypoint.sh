#!/bin/sh
# Write /srv/config.js from the environment, then run Caddy.
set -eu

check() {
  name=$1
  value=$2
  pattern=$3
  if [ -z "$value" ]; then
    echo "$name is empty or not set." >&2
    exit 1
  fi
  if ! printf '%s' "$value" | grep -Eq "$pattern"; then
    echo "$name contains characters outside the allowed set." >&2
    exit 1
  fi
}

API_BASE_URL=${API_BASE_URL:-}
API_KEY=${API_KEY:-}
check API_BASE_URL "$API_BASE_URL" '^[A-Za-z0-9._~:/-]+$'
check API_KEY "$API_KEY" '^[A-Za-z0-9._~-]+$'

mkdir -p /tmp/caddy/data /tmp/caddy/config
tmp=$(mktemp /srv/.config.js.XXXXXX)
printf 'window.__JSTALK_CONFIG__ = {"apiBaseUrl":"%s","apiKey":"%s"};\n' "$API_BASE_URL" "$API_KEY" >"$tmp"
chmod 644 "$tmp"
mv "$tmp" /srv/config.js

exec caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
