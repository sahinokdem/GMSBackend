#!/bin/sh

set -e

if [ -z "$DATABASE_URL" ]; then
  echo "❌ Error: DATABASE_URL environment variable is not set."
  exit 1
fi

echo "📦 Running prisma migrate deploy..."

if ! npx prisma migrate deploy; then
  echo "⚠️  prisma migrate deploy failed. Attempting to resolve..."
  MIGRATION_NAME=$(npx prisma migrate status --json | grep -A5 'lastMigration.name' | grep '"name"' | awk -F '"' '{print $4}')

  if [ -n "$MIGRATION_NAME" ]; then
    echo "🧹 Rolling back failed migration: $MIGRATION_NAME"
    npx prisma migrate resolve --rolled-back "$MIGRATION_NAME"
    echo "♻️ Retrying migrate deploy..."
    npx prisma migrate deploy
  else
    echo "❌ Could not determine failed migration name."
    exit 1
  fi
fi

echo "🚀 Starting app..."
exec npm run dev
