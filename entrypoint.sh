#!/bin/sh

set -e

if [ -z "$DATABASE_URL" ]; then
  echo "Error: DATABASE_URL environment variable is not set."
  exit 1
fi

echo "Running prisma migrate deploy..."
npx prisma migrate deploy || {
  echo "❌ migrate deploy failed, trying resolve strategy..."
  LAST_FAILED=$(ls -1 prisma/migrations | grep -B1 "gms_backend" | tail -n 1)
  npx prisma migrate resolve --applied "$LAST_FAILED"
  npx prisma migrate deploy
}

echo "✅ Starting app..."
exec npm run dev
