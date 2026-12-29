#!/usr/bin/env bash
# Run once on the server: creates the database password and points
# backend/.env at the MongoDB container. The old address is kept as a comment.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."

if [ -e mongo/.env ]; then
  echo "mongo/.env already exists; nothing changed." >&2
  exit 1
fi
old=$(sed -n 's/^MONGODB_URI=//p' backend/.env | tail -1)
if [ -z "$old" ]; then
  echo "MONGODB_URI not found in backend/.env" >&2
  exit 1
fi

# Keep the same database name.
db=${old#*://}
case "$db" in */*) db=${db#*/}; db=${db%%\?*} ;; *) db= ;; esac
db=${db:-rupasanay}
password=$(openssl rand -hex 24)

updated=$(sed 's/^MONGODB_URI=/# OLD_MONGODB_URI=/' backend/.env)
printf 'MONGO_INITDB_ROOT_USERNAME=rupasanay\nMONGO_INITDB_ROOT_PASSWORD=%s\nMONGO_DB=%s\n' "$password" "$db" > mongo/.env
printf '%s\n\nMONGODB_URI=mongodb://rupasanay:%s@mongo:27017/%s?authSource=admin\n' "$updated" "$password" "$db" > backend/.env
echo "Done. Database: $db"
