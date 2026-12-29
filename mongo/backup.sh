#!/usr/bin/env bash
# Saves a compressed backup in backups/ and deletes backups older than 14 days.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
mkdir -p backups
file="backups/mongo-$(date +%Y%m%d-%H%M%S).gz"
trap 'rm -f "$file.part"' EXIT
# shellcheck disable=SC2016
docker compose exec -T mongo sh -c 'mongodump --quiet --gzip --archive --authenticationDatabase admin \
  -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" --db "$MONGO_DB"' > "$file.part"
mv "$file.part" "$file"
find backups -name 'mongo-*.gz' -mtime +14 -delete
echo "Saved $file"
