#!/usr/bin/env bash
# Saves the Firebase key (one-line JSON on stdin) in backend/.env.
# Used by the deploy workflow. With empty input it changes nothing.
set -euo pipefail
umask 077
cd "$(dirname "$0")"

key=$(cat)
if [ -z "$key" ]; then
  exit 0
fi
case "$key" in
  *"'"* | *$'\n'*) echo "The Firebase key must be one line without single quotes." >&2; exit 1 ;;
  '{'*'"private_key"'*'}') ;;
  *) echo "The Firebase key is not a service account JSON." >&2; exit 1 ;;
esac

line="FIREBASE_SERVICE_ACCOUNT='$key'"
if grep -qxF -- "$line" .env; then
  exit 0
fi
rest=$(grep -v '^FIREBASE_SERVICE_ACCOUNT=' .env)
printf '%s\n%s\n' "$rest" "$line" > .env.new
# Keep the owner and permissions of the original file.
cat .env.new > .env
rm .env.new
echo "Firebase key saved in backend/.env"
