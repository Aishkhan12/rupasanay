#!/usr/bin/env bash
# Build and deploy the application containers. No host Nginx or MongoDB service.
set -euo pipefail
cd "$(dirname "$0")"

for file in backend/.env admin/.env website/.env; do
  if [ ! -f "$file" ]; then
    echo "Missing on the server: $file" >&2
    exit 1
  fi
done

if ! grep -q '^MONGODB_URI=.' backend/.env; then
  echo "backend/.env must contain MONGODB_URI for the existing API." >&2
  exit 1
fi

for service in backend website admin; do
  docker compose build "$service"
done

if ! docker compose up -d --remove-orphans --wait --wait-timeout 180; then
  docker compose ps -a
  docker compose logs --tail 50
  exit 1
fi

docker image prune -f
echo "Deployed $(git rev-parse --short HEAD)"
