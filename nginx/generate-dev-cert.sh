#!/bin/sh
# Creates a self-signed certificate, for local use or for the very first start on
# the server (letsencrypt.sh then replaces it). Never overwrites existing files.
set -eu
cd "$(dirname "$0")/.."
. ./nginx/.env
if [ -e nginx/certs/fullchain.pem ] || [ -e nginx/certs/privkey.pem ]; then
  echo "nginx/certs already has a certificate; not overwriting." >&2
  exit 1
fi
mkdir -p nginx/certs
umask 077
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=$WEB_DOMAIN" \
  -addext "subjectAltName=DNS:$WEB_DOMAIN,DNS:www.$WEB_DOMAIN,DNS:$ADMIN_DOMAIN,DNS:$API_DOMAIN" \
  -keyout nginx/certs/privkey.pem -out nginx/certs/fullchain.pem
echo "Created nginx/certs/fullchain.pem and privkey.pem"
