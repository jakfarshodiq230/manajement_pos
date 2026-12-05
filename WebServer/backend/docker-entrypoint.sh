#!/usr/bin/env bash
set -e

cd /var/www

if [ ! -f .env ]; then
  cp .env.example .env
fi

if [ -z "${APP_KEY}" ] && ! grep -q "^APP_KEY=base64:" .env; then
  php artisan key:generate --force
fi

php artisan config:clear || true
php artisan migrate --force

if [ "${SEED_ON_START:-false}" = "true" ]; then
  php artisan db:seed --force || true
fi

chown -R www-data:www-data /var/www/storage /var/www/bootstrap/cache

exec apache2-foreground
