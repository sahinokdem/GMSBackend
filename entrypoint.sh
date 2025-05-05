#!/bin/sh

set -e

if [ -z "$DATABASE_URL" ]; then
  echo "Error: DATABASE_URL environment variable is not set."
  exit 1
fi

echo "Running prisma migrate deploy..."
npx prisma migrate dev --name init

echo "Starting app..."
exec npm run dev
