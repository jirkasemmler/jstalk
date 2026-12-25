#!/bin/bash
# Smoke checks for the compose stack (acceptance criteria 2 to 6 of spec 2.4.1).
# It starts the stack, then restarts it. On exit, pass or fail, it runs `docker compose down -v`,
# so it DELETES the compose project's data volumes (and any data in a stack that was already up).
set -euo pipefail

cd "$(dirname "$0")/.."

KEY=${CONTROL_CENTER_API_KEY:-dev-control-center-key}
WEB=http://localhost
CC=http://control.localhost
RESOLVE=(--resolve localhost:80:127.0.0.1 --resolve control.localhost:80:127.0.0.1)
OPERATOR_EMAIL="smoke-$(date +%s)@jstalk.test"
OPERATOR_PASSWORD="smoke-password-2026"

fail() {
  echo "FAIL: $*" >&2
  exit 1
}

pass() {
  echo "ok: $*"
}

# curl wrapper: resolves the local hostnames without relying on *.localhost support.
c() {
  curl -sS --max-time 20 "${RESOLVE[@]}" "$@"
}

status() {
  c -o /dev/null -w '%{http_code}' "$@"
}

sign_in() { # email password -> HTTP status, cookie header in /tmp file
  c -o /dev/null -D "$HEADERS" -w '%{http_code}' -X POST "$WEB/api/auth/sign-in/email" \
    -H 'Content-Type: application/json' -H "Origin: $WEB" \
    -d "{\"email\":\"$1\",\"password\":\"$2\"}"
}

HEADERS=$(mktemp)
cleanup() {
  local status=$?
  rm -f "$HEADERS"
  echo "== Cleanup: docker compose down -v"
  docker compose down -v >/dev/null 2>&1 || echo "WARNING: docker compose down -v failed; remove the stack by hand" >&2
  exit "$status"
}
trap cleanup EXIT

echo "== Criterion 2: stack starts and serves both apps"
docker compose up -d --wait
[ "$(status -L "$WEB/")" = 200 ] || fail "$WEB/ did not answer 200"
pass "$WEB/ answers 200"
[ "$(status "$WEB/api/openapi.json")" = 200 ] || fail "openapi.json did not answer 200"
OPENAPI=$(c "$WEB/api/openapi.json")
grep -q '"openapi"' <<<"$OPENAPI" || fail "openapi.json is not an OpenAPI document"
pass "openapi.json answers 200 with JSON"
[ "$(status "$WEB/api/docs")" = 200 ] || fail "$WEB/api/docs did not answer 200"
SHOWCASE=$(c "$WEB/api/docs/ui")
SHOWCASE_JS=$(grep -o '/api/docs/ui/assets/[^"]*\.js' <<<"$SHOWCASE" | head -1 || true)
[ -n "$SHOWCASE_JS" ] || fail "$WEB/api/docs/ui is not the showcase page"
[ "$(status "$WEB$SHOWCASE_JS")" = 200 ] || fail "$SHOWCASE_JS did not answer 200"
pass "API docs and the design system showcase answer without sign-in"
[ "$(status "$CC/")" = 200 ] || fail "$CC/ did not answer 200"
INDEX=$(c "$CC/")
grep -qi '<div id="root"' <<<"$INDEX" || fail "$CC/ is not the control center index.html"
pass "$CC/ serves index.html"
CONFIG=$(c "$CC/config.js")
grep -q '"apiBaseUrl":"http://localhost"' <<<"$CONFIG" || fail "config.js has no apiBaseUrl http://localhost"
grep -q "\"apiKey\":\"$KEY\"" <<<"$CONFIG" || fail "config.js has no local key"
pass "config.js carries apiBaseUrl and key"

echo "== Criterion 3: seeded operator signs in"
[ "$(sign_in eva@jstalk.test eva-demo-2026)" = 200 ] || fail "Eva could not sign in"
grep -qi '^set-cookie:' "$HEADERS" || fail "sign-in set no cookie"
pass "Eva signs in with a session cookie"

echo "== Criterion 4: control center feed and CORS"
BODY=$(mktemp)
CODE=$(c -o "$BODY" -D "$HEADERS" -w '%{http_code}' -X POST "$WEB/api/v1/calls" \
  -H "X-API-Key: $KEY" -H "Origin: $CC" -H 'Content-Type: application/json' \
  -d '{"type":"missed","from":"+420 777 000 111"}')
[ "$CODE" = 201 ] || fail "POST /api/v1/calls answered $CODE"
rm -f "$BODY"
grep -qi "^access-control-allow-origin: $CC" "$HEADERS" || fail "no Access-Control-Allow-Origin on feed response"
grep -qi '^vary:.*origin' "$HEADERS" || fail "no Vary: Origin on feed response"
pass "feed answers $CODE with CORS headers"
CODE=$(c -o /dev/null -D "$HEADERS" -w '%{http_code}' -X OPTIONS "$WEB/api/v1/calls" \
  -H "Origin: $CC" -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type,x-api-key')
[ "$CODE" = 204 ] || fail "preflight answered $CODE"
grep -qi "^access-control-allow-origin: $CC" "$HEADERS" || fail "preflight has no allowed origin"
grep -qi '^access-control-allow-methods:' "$HEADERS" || fail "preflight has no allowed methods"
grep -qi '^access-control-allow-headers:' "$HEADERS" || fail "preflight has no allowed headers"
pass "preflight answers 204 with allowed origin, methods and headers"

echo "== Criterion 5: data survives restart, down and up"
CODE=$(c -o /dev/null -w '%{http_code}' -X POST "$WEB/api/auth/sign-up/email" \
  -H 'Content-Type: application/json' -H "Origin: $WEB" \
  -d "{\"name\":\"Smoke Operator\",\"email\":\"$OPERATOR_EMAIL\",\"password\":\"$OPERATOR_PASSWORD\"}")
[ "$CODE" = 200 ] || fail "sign-up answered $CODE"
docker compose restart
docker compose up -d --wait
[ "$(sign_in "$OPERATOR_EMAIL" "$OPERATOR_PASSWORD")" = 200 ] || fail "new operator lost after restart"
pass "new operator signs in after restart"
docker compose down
docker compose up -d --wait
[ "$(sign_in "$OPERATOR_EMAIL" "$OPERATOR_PASSWORD")" = 200 ] || fail "new operator lost after down and up"
LOGS=$(docker compose logs web)
grep -q 'seed was skipped' <<<"$LOGS" || fail "web log does not say the seed was skipped"
pass "new operator signs in after down and up; seed was skipped"

echo "== Criterion 6: down -v resets the data"
docker compose down -v
docker compose up -d --wait
GONE=$(sign_in "$OPERATOR_EMAIL" "$OPERATOR_PASSWORD")
[ "$GONE" = 401 ] || fail "new operator should be rejected with 401 after down -v, got $GONE"
[ "$(sign_in eva@jstalk.test eva-demo-2026)" = 200 ] || fail "Eva cannot sign in after reset"
pass "after down -v the new operator is gone and Eva signs in"

echo "All smoke checks passed."
