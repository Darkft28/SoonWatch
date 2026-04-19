#!/bin/sh
set -e

echo "Running Prisma db push..."
npx prisma db push --skip-generate --accept-data-loss

echo "Starting backend server..."
exec npx tsx src/index.ts
