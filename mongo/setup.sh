#!/usr/bin/env bash
# Run once on the server: creates the database password in backend/.env and
# points the backend at the MongoDB container. The old address stays as a comment.
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."

if grep -q '^MONGO_INITDB_ROOT_PASSWORD=' backend/.env; then
  echo "backend/.env already has the database password; nothing changed." >&2
  exit 1
fi
# MongoDB only sets its password on the very first start.
if [ -n "$(docker compose ps -aq mongo)" ]; then
  echo "The mongo container was already started without a password; nothing changed." >&2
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
cat > backend/.env <<EOF
$updated

# MongoDB container (do not change the password here after the first start)
MONGO_INITDB_ROOT_USERNAME=rupasanay
MONGO_INITDB_ROOT_PASSWORD=$password
MONGO_DB=$db
MONGODB_URI=mongodb://rupasanay:$password@mongo:27017/$db?authSource=admin
EOF
echo "Done. Database: $db"
