#!/bin/sh
# Start the web container: migrate, seed an empty database, then run the server.
set -eu

cd /app
node scripts/migrate.mjs
node scripts/seed.mjs
exec node apps/web/server.js
