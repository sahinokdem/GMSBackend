#!/bin/sh

set -e

if [ -z "$DATABASE_URL" ]; then
  echo "Error: DATABASE_URL environment variable is not set."
  exit 1
fi

echo "Looking for failed migrations..."

FAILED_MIGRATION=$(ls prisma/migrations | grep -v '\.lock$' | xargs -I{} sh -c "grep -q 'rolled_back' prisma/migrations/{}/migration_lock.toml 2>/dev/null && echo {}" | tail -n1)

if [ -n "$FAILED_MIGRATION" ]; then
  echo "⚠️ Found failed migration: $FAILED_MIGRATION. Resolving..."
  npx prisma migrate resolve --rolled-back "$FAILED_MIGRATION"
fi

echo "Running prisma migrate deploy..."
npx prisma migrate deploy

echo "Starting app..."
exec npm run dev