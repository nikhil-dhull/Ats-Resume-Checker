#!/usr/bin/env bash
# deploy.sh — production deploy helper
set -e

echo "🚀  Deploying BrandForge..."

docker compose pull
docker compose build --no-cache
docker compose up -d --remove-orphans
docker compose ps

echo "✅  Deployment complete."
