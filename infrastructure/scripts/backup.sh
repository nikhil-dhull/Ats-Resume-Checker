#!/usr/bin/env bash
# backup.sh — backs up MongoDB data
set -e

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="./backups/${TIMESTAMP}"
mkdir -p "$BACKUP_DIR"

echo "📦  Backing up MongoDB to ${BACKUP_DIR}..."
docker exec branding_mongo mongodump \
  --db personal_branding_db \
  --out "/tmp/backup_${TIMESTAMP}"

docker cp "branding_mongo:/tmp/backup_${TIMESTAMP}" "$BACKUP_DIR"
echo "✅  Backup saved to ${BACKUP_DIR}"
