#!/bin/bash
# jstalk deploy agent, run by systemd as root. Polls the instance metadata key
# `app-version` and deploys that commit SHA with docker compose. Reports through
# the guest attribute jstalk/status: "<sha> ok" or "<sha> failed: <reason>".
set -uo pipefail

APP_DIR=/opt/jstalk
STATE_DIR=/var/lib/jstalk
MD_BASE=http://metadata.google.internal/computeMetadata/v1
POLL_SECONDS=${POLL_SECONDS:-10}

log() { echo "jstalk-deploy-agent: $*"; }

# Prints an instance attribute, or nothing when it is not set.
md_attr() {
  curl -fsS --max-time 10 -H 'Metadata-Flavor: Google' "$MD_BASE/instance/attributes/$1" 2>/dev/null || true
}

# Only the base compose file, never an override.
compose() {
  docker compose -p jstalk --project-directory "$APP_DIR" \
    --env-file "$APP_DIR/.env" -f "$APP_DIR/docker-compose.yml" "$@"
}

# Replaces or adds KEY=value in .env, keeping mode 600.
set_env() {
  local key=$1 value=$2
  (
    umask 077
    { grep -v "^${key}=" "$APP_DIR/.env" || true; echo "${key}=${value}"; } >"$APP_DIR/.env.agent.new"
  )
  mv "$APP_DIR/.env.agent.new" "$APP_DIR/.env"
  chmod 600 "$APP_DIR/.env"
}

set_images() {
  local repo=$1 sha=$2
  set_env WEB_IMAGE "$repo/web:$sha"
  set_env CONTROL_CENTER_IMAGE "$repo/control-center:$sha"
}

# Writes the status guest attribute, retrying a few times. The value is one line.
report() {
  local value attempt
  value=$(printf '%s' "$1" | tr '\n\r' '  ' | cut -c1-400)
  for attempt in 1 2 3 4 5; do
    if curl -fsS --max-time 10 -X PUT --data "$value" -H 'Metadata-Flavor: Google' \
      "$MD_BASE/instance/guest-attributes/jstalk/status" >/dev/null 2>&1; then
      log "status: $value"
      return 0
    fi
    sleep "$attempt"
  done
  log "could not write the status: $value"
  return 1
}

# Deploys one SHA. Always ends with a status and the SHA recorded as handled.
deploy() {
  local sha=$1 repo out reason previous
  repo=$(md_attr jstalk-image-repo)
  if [ -z "$repo" ]; then
    report "$sha failed: jstalk-image-repo metadata is empty"
    return
  fi

  set_images "$repo" "$sha"
  if out=$(timeout 600 docker compose -p jstalk --project-directory "$APP_DIR" --env-file "$APP_DIR/.env" -f "$APP_DIR/docker-compose.yml" pull 2>&1 && compose up -d --wait --wait-timeout 300 2>&1); then
    echo "$sha" >"$STATE_DIR/last-deployed"
    report "$sha ok"
    return
  fi

  reason=$(printf '%s' "$out" | grep -v '^\s*$' | tail -n 1)
  log "deploy of $sha failed: $out"
  previous=$(cat "$STATE_DIR/last-deployed" 2>/dev/null || true)
  if [[ "$previous" =~ ^[0-9a-f]{40}$ ]] && [ "$previous" != "$sha" ]; then
    log "restoring $previous"
    set_images "$repo" "$previous"
    compose up -d >/dev/null 2>&1 || log "restoring $previous also failed"
  fi
  report "$sha failed: ${reason:-unknown error}"
}

mkdir -p "$STATE_DIR"

while true; do
  version=$(md_attr app-version)
  handled=$(cat "$STATE_DIR/last-handled" 2>/dev/null || true)
  if [ -n "$version" ] && [ "$version" != "$handled" ]; then
    if [[ "$version" =~ ^[0-9a-f]{40}$ ]]; then
      log "deploying $version"
      deploy "$version"
    else
      report "$version failed: invalid app-version"
    fi
    # Recorded after a failure too, so a failed SHA is not retried in a loop.
    echo "$version" >"$STATE_DIR/last-handled"
  fi
  sleep "$POLL_SECONDS"
done
