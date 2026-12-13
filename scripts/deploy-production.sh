#!/usr/bin/env bash

set -Eeuo pipefail

COMPOSE_DIR="/home/ubuntu"
COMPOSE_FILE="$COMPOSE_DIR/compose.prod.yaml"
NEW_COMPOSE="$COMPOSE_DIR/compose.prod.yaml.new"
BACKUP_FILE="$COMPOSE_FILE.backup"

log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"
}

die() {
  log "ERROR: $*"
  exit 1
}

wait_for_health() {
  local container="$1"
  local retries=40

  for i in $(seq 1 "$retries"); do
    local status

    status=$(sudo docker inspect \
      --format '{{.State.Health.Status}}' \
      "$container" 2>/dev/null || echo "missing")

    if [ "$status" = "healthy" ]; then
      log "$container is healthy"
      return 0
    fi

    if [ "$status" = "unhealthy" ] || [ "$status" = "missing" ]; then
      log "$container health check failed: $status"
      return 1
    fi

    log "Waiting for $container: $status ($i/$retries)"
    sleep 5
  done

  log "$container health check timed out"
  return 1
}

restore_compose() {
  if [ ! -f "$BACKUP_FILE" ]; then
    log "CRITICAL: Previous Compose backup is missing"
    return 1
  fi

  cp "$BACKUP_FILE" "$COMPOSE_FILE" || {
    log "CRITICAL: Could not restore previous Compose file"
    return 1
  }
}

rollback() {
  local old_tag="$1"

  log "Starting rollback to $old_tag"

  restore_compose || return 1

  log "Restoring previous API"

  sudo env IMAGE_TAG="$old_tag" docker compose \
    -f "$COMPOSE_FILE" \
    up -d --no-deps --force-recreate api || {
      log "CRITICAL: Could not start previous API"
      return 1
    }

  wait_for_health monorepo-prod-api || return 1

  log "Restoring previous Web"

  sudo env IMAGE_TAG="$old_tag" docker compose \
    -f "$COMPOSE_FILE" \
    up -d --no-deps --force-recreate web || {
      log "CRITICAL: Could not start previous Web"
      return 1
    }

  wait_for_health monorepo-prod-web || return 1

  log "Rollback completed successfully"
}

main() {
  local new_tag="${1:-}"

  [ -n "$new_tag" ] || die "New image tag is required"
  [[ "$new_tag" =~ ^[0-9a-f]{40}$ ]] ||
    die "Image tag must be a 40-character commit SHA"

  [ -f "$COMPOSE_FILE" ] || die "Production Compose file not found"
  [ -f "$NEW_COMPOSE" ] || die "New Compose file not found"

  local api_image
  local web_image
  local old_tag

  api_image=$(sudo docker inspect \
    --format '{{.Config.Image}}' monorepo-prod-api)

  web_image=$(sudo docker inspect \
    --format '{{.Config.Image}}' monorepo-prod-web)

  [[ "$api_image" == ghcr.io/batbilegt1/monorepo-api:* ]] ||
    die "Unexpected running API image"

  [[ "$web_image" == ghcr.io/batbilegt1/monorepo-web:* ]] ||
    die "Unexpected running Web image"

  old_tag="${api_image##*:}"

  [ "$old_tag" = "${web_image##*:}" ] ||
    die "API and Web are running different image tags"

  [[ "$old_tag" =~ ^[0-9a-f]{40}$ ]] ||
    die "Previous image tag is not a valid commit SHA"

  [ "$old_tag" != "$new_tag" ] ||
    die "New image tag is already running"

  log "Previous release: $old_tag"
  log "New release: $new_tag"

  log "Validating new Compose configuration"

  sudo env IMAGE_TAG="$new_tag" docker compose \
    -f "$NEW_COMPOSE" config --quiet ||
    die "New Compose configuration is invalid"

  log "Backing up current Compose file"

  cp -p "$COMPOSE_FILE" "$BACKUP_FILE" ||
    die "Could not back up current Compose file"

  mv "$NEW_COMPOSE" "$COMPOSE_FILE" ||
    die "Could not activate new Compose file"

  log "Pulling new images"

  if ! sudo env IMAGE_TAG="$new_tag" docker compose \
    -f "$COMPOSE_FILE" pull migrate api web; then

    log "Image pull failed; restoring previous Compose file"
    restore_compose || log "CRITICAL: Compose restoration failed"
    return 1
  fi

  log "Running database migrations"

  if ! sudo env IMAGE_TAG="$new_tag" docker compose \
    -f "$COMPOSE_FILE" run --rm migrate; then

    log "Migration failed; restoring previous Compose file"
    restore_compose || log "CRITICAL: Compose restoration failed"
    return 1
  fi

  log "Starting new API without dependencies"

  if ! sudo env IMAGE_TAG="$new_tag" docker compose \
    -f "$COMPOSE_FILE" \
    up -d --no-deps --force-recreate api; then

    log "New API could not start"
    rollback "$old_tag" ||
      log "CRITICAL: Automatic rollback failed"
    return 1
  fi

  if ! wait_for_health monorepo-prod-api; then
    log "New API failed health check"
    rollback "$old_tag" ||
      log "CRITICAL: Automatic rollback failed"
    return 1
  fi

  log "Starting new Web without dependencies"

  if ! sudo env IMAGE_TAG="$new_tag" docker compose \
    -f "$COMPOSE_FILE" \
    up -d --no-deps --force-recreate web; then

    log "New Web could not start"
    rollback "$old_tag" ||
      log "CRITICAL: Automatic rollback failed"
    return 1
  fi

  if ! wait_for_health monorepo-prod-web; then
    log "New Web failed health check"
    rollback "$old_tag" ||
      log "CRITICAL: Automatic rollback failed"
    return 1
  fi

  log "Deployment completed successfully"

  sudo docker compose -f "$COMPOSE_FILE" ps
  return 0
}

main "$@"
