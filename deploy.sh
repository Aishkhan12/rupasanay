#!/usr/bin/env bash
# Builds and restarts everything. Runs on the server, by GitHub Actions or by hand.
set -euo pipefail
cd "$(dirname "$0")"

for file in backend/.env admin/.env website/.env nginx/.env; do
  if [ ! -f "$file" ]; then
    echo "Missing on the server: $file" >&2
    exit 1
  fi
done

# nginx needs some certificate to start. Until nginx/letsencrypt.sh has run,
# use a temporary one (browsers show a warning).
if [ ! -f nginx/certs/fullchain.pem ] && [ ! -f nginx/certs/privkey.pem ]; then
  ./nginx/generate-dev-cert.sh
fi

if ! grep -q '^MONGO_INITDB_ROOT_PASSWORD=.' backend/.env; then
  echo "Run ./mongo/setup.sh first: the database has no password yet." >&2
  exit 1
fi

# User balances are stored in Firebase, so the site cannot work without this.
if ! grep -q '^FIREBASE_SERVICE_ACCOUNT=.' backend/.env; then
  echo "FIREBASE_SERVICE_ACCOUNT is missing in backend/.env" >&2
  exit 1
fi

# One image at a time, to need less memory. The old version keeps running
# meanwhile, and stays up if a build fails.
for service in backend website admin; do
  docker compose build "$service"
done

if ! docker compose up -d --wait --wait-timeout 180; then
  docker compose ps -a
  docker compose logs --tail 50
  exit 1
fi

# Recreate nginx so it loads changed settings and renewed certificates.
docker compose up -d --no-deps --force-recreate --wait nginx
docker image prune -f
echo "Deployed $(git rev-parse --short HEAD)"
