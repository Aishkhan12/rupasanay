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

# Install and configure the host reverse proxy. The deployment account needs
# passwordless sudo for these commands when this script runs from CI.
sudo apt-get update
sudo apt-get install -y nginx
sudo install -d -m 755 /etc/nginx/sites-available /etc/nginx/sites-enabled /etc/nginx/certs /var/www
sudo install -m 644 nginx/host.conf /etc/nginx/sites-available/rupasanay
sudo install -m 644 nginx/certs/fullchain.pem /etc/nginx/certs/fullchain.pem
sudo install -m 600 nginx/certs/privkey.pem /etc/nginx/certs/privkey.pem
sudo ln -sfn /etc/nginx/sites-available/rupasanay /etc/nginx/sites-enabled/rupasanay
if [ -L /etc/nginx/sites-enabled/default ]; then
  sudo unlink /etc/nginx/sites-enabled/default
fi
sudo ln -sfn "$PWD/nginx/acme" /var/www/acme

if ! grep -q '^MONGO_INITDB_ROOT_PASSWORD=.' backend/.env; then
  echo "Run ./mongo/setup.sh first: the database has no password yet." >&2
  exit 1
fi


# One image at a time, to need less memory. The old version keeps running
# meanwhile, and stays up if a build fails.
for service in backend website admin; do
  docker compose build "$service"
done

if ! docker compose up -d --remove-orphans --wait --wait-timeout 180; then
  docker compose ps -a
  docker compose logs --tail 50
  exit 1
fi

# Reload the host Nginx after deploying the app containers.
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx
docker image prune -f

# Get the HTTPS certificate, or renew it when it is close to expiry.
if ! ./nginx/letsencrypt.sh; then
  echo "WARNING: the site is running, but the HTTPS certificate could not be updated."
fi
echo "Deployed $(git rev-parse --short HEAD)"
