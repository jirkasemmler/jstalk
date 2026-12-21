#!/bin/bash
# Boot-time setup of the jstalk VM. Runs as root on every boot (GCE startup-script)
# and is idempotent. It reads everything from instance metadata, never from Terraform.
# It writes the compose file, Caddyfile and .env, mounts the data disk and installs
# the deploy agent. It does not start the app: the agent does (deploy-agent.sh).
set -euo pipefail

export HOME=/root
export PATH="$PATH:/usr/lib/google-cloud-sdk/bin"

APP_DIR=/opt/jstalk
STATE_DIR=/var/lib/jstalk
DATA_MOUNT=/mnt/disks/data
DATA_DEVICE=/dev/disk/by-id/google-jstalk-data
MD_URL=http://metadata.google.internal/computeMetadata/v1/instance/attributes

log() { echo "jstalk-startup: $*"; }

# Prints an attribute, or nothing when it is not set.
md() { curl -fsS --max-time 10 -H 'Metadata-Flavor: Google' "$MD_URL/$1" 2>/dev/null || true; }

# Prints an attribute and stops when it is empty.
md_required() {
  local value
  value=$(md "$1")
  if [ -z "$value" ]; then
    log "required metadata '$1' is empty" >&2
    exit 1
  fi
  printf '%s' "$value"
}

is_sha() { [[ "$1" =~ ^[0-9a-f]{40}$ ]]; }

# --- 1. Docker --------------------------------------------------------------

if ! command -v docker >/dev/null 2>&1 || ! docker compose version >/dev/null 2>&1; then
  log "installing Docker Engine"
  export DEBIAN_FRONTEND=noninteractive
  apt-get update -y
  apt-get install -y ca-certificates curl gnupg
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  # shellcheck source=/dev/null
  codename=$(. /etc/os-release && echo "$VERSION_CODENAME")
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian $codename stable" \
    >/etc/apt/sources.list.d/docker.list
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
# Docker (and so the containers) must not start before the data disk is mounted.
mkdir -p /etc/systemd/system/docker.service.d
printf '[Unit]\nRequiresMountsFor=/mnt/disks/data\n' >/etc/systemd/system/docker.service.d/jstalk-data-mount.conf
systemctl daemon-reload
systemctl enable --now docker

# --- 2. Data disk -----------------------------------------------------------

for _ in $(seq 1 30); do
  [ -e "$DATA_DEVICE" ] && break
  sleep 1
done
if [ ! -e "$DATA_DEVICE" ]; then
  log "data disk $DATA_DEVICE not found" >&2
  exit 1
fi

# Format only a disk that has no filesystem yet.
if ! blkid "$DATA_DEVICE" >/dev/null 2>&1; then
  log "formatting $DATA_DEVICE as ext4"
  mkfs.ext4 -m 0 -F "$DATA_DEVICE"
fi

mkdir -p "$DATA_MOUNT"
if ! grep -qs " $DATA_MOUNT " /etc/fstab; then
  uuid=$(blkid -s UUID -o value "$DATA_DEVICE")
  echo "UUID=$uuid $DATA_MOUNT ext4 discard,defaults,nofail 0 2" >>/etc/fstab
fi
if ! mountpoint -q "$DATA_MOUNT"; then
  mount "$DATA_MOUNT"
fi
# Never let the app write to the boot disk when the mount failed.
if ! mountpoint -q "$DATA_MOUNT"; then
  log "$DATA_MOUNT is not mounted" >&2
  exit 1
fi

# uid 1000 is the `node` user the web container runs as.
mkdir -p "$DATA_MOUNT/jstalk" "$DATA_MOUNT/caddy"
chown 1000:1000 "$DATA_MOUNT/jstalk"

# --- 3. Compose file, Caddyfile and .env ------------------------------------

domain=$(md_required jstalk-domain)
time_zone=$(md_required jstalk-time-zone)
image_repo=$(md_required jstalk-image-repo)
auth_secret=$(md_required jstalk-auth-secret)
api_key=$(md_required jstalk-api-key)

mkdir -p "$APP_DIR/docker" "$STATE_DIR"
md_required jstalk-compose >"$APP_DIR/docker-compose.yml"
md_required jstalk-caddyfile >"$APP_DIR/docker/Caddyfile"
# The VM runs the base compose file alone. Its local override must never exist here.
rm -f "$APP_DIR/docker-compose.override.yml"

# Image tags on boot. Prefer the current app-version, unless it is known to have failed
# (handled but never deployed) or is not a SHA. Then fall back to the last SHA that did
# deploy. With neither, print nothing: the tags are left out and nothing app-related starts.
choose_tag() {
  local app_version=$1 last_handled=$2 last_deployed=$3
  if is_sha "$app_version" && { [ "$app_version" != "$last_handled" ] || [ "$app_version" = "$last_deployed" ]; }; then
    echo "$app_version"
  elif is_sha "$last_deployed"; then
    echo "$last_deployed"
  fi
}

tag=$(choose_tag "$(md app-version)" \
  "$(cat "$STATE_DIR/last-handled" 2>/dev/null || true)" \
  "$(cat "$STATE_DIR/last-deployed" 2>/dev/null || true)")

(
  umask 077
  {
    echo "DOMAIN=$domain"
    echo "PUBLIC_SCHEME=https"
    echo "APP_TIME_ZONE=$time_zone"
    echo "BETTER_AUTH_SECRET=$auth_secret"
    echo "CONTROL_CENTER_API_KEY=$api_key"
    echo "DATA_DIR=$DATA_MOUNT/jstalk"
    echo "CADDY_DATA_DIR=$DATA_MOUNT/caddy"
    if [ -n "$tag" ]; then
      echo "WEB_IMAGE=$image_repo/web:$tag"
      echo "CONTROL_CENTER_IMAGE=$image_repo/control-center:$tag"
    fi
  } >"$APP_DIR/.env.startup.new"
)
chmod 600 "$APP_DIR/.env.startup.new"
mv "$APP_DIR/.env.startup.new" "$APP_DIR/.env"

# --- 4. Docker credentials for Artifact Registry ----------------------------

if ! command -v gcloud >/dev/null 2>&1; then
  log "gcloud is missing on this image" >&2
  exit 1
fi
gcloud auth configure-docker "${image_repo%%/*}" --quiet

# --- 5. Deploy agent --------------------------------------------------------

md_required jstalk-deploy-agent >/usr/local/sbin/jstalk-deploy-agent
chmod 755 /usr/local/sbin/jstalk-deploy-agent

cat >/etc/systemd/system/jstalk-deploy-agent.service <<'UNIT'
[Unit]
Description=jstalk deploy agent (applies the app-version metadata)
After=docker.service network-online.target google-startup-scripts.service
Wants=network-online.target
Requires=docker.service

[Service]
Environment=HOME=/root
Environment=DOCKER_CONFIG=/root/.docker
Environment=PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/lib/google-cloud-sdk/bin
ExecStart=/usr/local/sbin/jstalk-deploy-agent
Restart=always
RestartSec=5
User=root

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable jstalk-deploy-agent.service
# --no-block: this script runs inside google-startup-scripts.service (oneshot) and the
# agent unit is ordered After= it, so a blocking restart would wait on this script forever.
systemctl --no-block restart jstalk-deploy-agent.service
log "done"
