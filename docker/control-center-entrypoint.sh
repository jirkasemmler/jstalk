#!/bin/sh
# Write /srv/config.js from the environment, then run Caddy.
set -eu

fail() {
  echo "$1 is empty, or contains characters outside the allowed set." >&2
  exit 1
}

# Globs match the whole value, newlines included, which grep -E would not.
API_BASE_URL=${API_BASE_URL:-}
API_KEY=${API_KEY:-}
[ -n "$API_BASE_URL" ] || fail API_BASE_URL
case $API_BASE_URL in
  *[!A-Za-z0-9._~:/-]*) fail API_BASE_URL ;;
esac
[ -n "$API_KEY" ] || fail API_KEY
case $API_KEY in
  *[!A-Za-z0-9._~-]*) fail API_KEY ;;
esac

mkdir -p /tmp/caddy/data /tmp/caddy/config
tmp=$(mktemp /srv/.config.js.XXXXXX)
printf 'window.__JSTALK_CONFIG__ = {"apiBaseUrl":"%s","apiKey":"%s"};\n' "$API_BASE_URL" "$API_KEY" >"$tmp"
chmod 644 "$tmp"
mv "$tmp" /srv/config.js

exec caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
