#!/usr/bin/env bash
# Copies the old database (OLD_MONGODB_URI in backend/.env) into the MongoDB
# container. Only reads from the old one, and refuses to run if the new one
# already has data. The backend is stopped during the copy.
set -euo pipefail
cd "$(dirname "$0")/.."

old=$(sed -n 's/^# OLD_MONGODB_URI=//p' backend/.env | tail -1)
if [ -z "$old" ]; then
  echo "OLD_MONGODB_URI not found in backend/.env; run mongo/setup.sh first." >&2
  exit 1
fi

docker compose stop backend
docker compose up -d --wait mongo
OLD_URI="$old" docker compose exec -T -e OLD_URI mongo bash -euo pipefail -c '
  new="mongodb://$MONGO_INITDB_ROOT_USERNAME:$MONGO_INITDB_ROOT_PASSWORD@localhost/$MONGO_DB?authSource=admin"
  count=$(mongosh "$new" --quiet --eval "db.getCollectionNames().length")
  if [ "$count" != 0 ]; then
    echo "The new database already has data; nothing copied." >&2
    exit 1
  fi
  mongodump --uri "$OLD_URI" --archive | mongorestore --uri "${new/\/$MONGO_DB\?/\/?}" --archive --nsInclude "$MONGO_DB.*"
  mongosh "$new" --quiet --eval "db.getCollectionNames().sort().forEach(c => print(c, db[c].countDocuments()))"
'
echo "Copied. Start the backend again with ./deploy.sh"
