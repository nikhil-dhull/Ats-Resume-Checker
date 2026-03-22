#!/usr/bin/env bash
# setup.sh — initial environment bootstrap
set -e

echo "🔧  Setting up BrandForge..."

# Create .env if not exists
if [ ! -f backend/.env ]; then
  cp backend/.env.example backend/.env
  echo "✅  Created backend/.env — please fill in your API keys before running."
else
  echo "⚠️   backend/.env already exists."
fi

# Create upload directories
mkdir -p backend/uploads/resumes backend/uploads/temp backend/logs

echo ""
echo "📋  Next steps:"
echo "   1. Edit backend/.env — set ANTHROPIC_API_KEY and SECRET_KEY"
echo "   2. Run: docker compose build"
echo "   3. Run: docker compose up -d"
echo "   4. Visit: http://localhost"
echo ""
