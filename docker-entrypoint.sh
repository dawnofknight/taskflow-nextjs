#!/bin/sh
set -e

echo "Starting application..."

# Run database migrations if needed
if [ -f "./prisma/schema.prisma" ]; then
  echo "Pushing database schema..."
  npx prisma db push --skip-generate
  
  # Run seed if SEED_DB environment variable is set
  if [ "$SEED_DB" = "true" ]; then
    echo "Seeding database..."
    npx prisma db seed || echo "Seed script not available or failed"
  fi
fi

echo "Starting Next.js server..."
exec "$@"
