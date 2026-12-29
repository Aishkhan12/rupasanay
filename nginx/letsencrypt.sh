#!/usr/bin/env bash
# Gets or renews the real HTTPS certificate. Run on the server while nginx is up
# and the domains point to it. Safe to run daily: it only renews near expiry.
# Pass --dry-run to test without changing anything.
set -euo pipefail
cd "$(dirname "$0")/.."
. ./nginx/.env
mkdir -p nginx/acme nginx/letsencrypt

domains=(-d "$WEB_DOMAIN" -d "$ADMIN_DOMAIN" -d "$API_DOMAIN")
# One name without a DNS record would make the whole request fail.
if getent ahostsv4 "www.$WEB_DOMAIN" > /dev/null; then
  domains+=(-d "www.$WEB_DOMAIN")
else
  echo "www.$WEB_DOMAIN has no DNS record; leaving it out."
fi

docker run --rm \
  -v "$PWD/nginx/letsencrypt:/etc/letsencrypt" \
  -v "$PWD/nginx/acme:/var/www/acme" \
  -v "$PWD/nginx/certs:/certs" \
  certbot/certbot certonly --webroot -w /var/www/acme \
  --non-interactive --agree-tos --register-unsafely-without-email \
  --cert-name site --keep-until-expiring --expand \
  "${domains[@]}" \
  --deploy-hook 'cp -L "$RENEWED_LINEAGE/fullchain.pem" "$RENEWED_LINEAGE/privkey.pem" /certs/' \
  "$@"

docker compose exec -T nginx nginx -s reload
