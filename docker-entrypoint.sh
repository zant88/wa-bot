#!/bin/bash
set -e

echo "Starting WhatsApp Bot Backend..."

# Wait for PostgreSQL to be ready
echo "Waiting for PostgreSQL to be ready..."
while ! nc -z $DB_HOST $DB_PORT; do
  echo "PostgreSQL is unavailable - sleeping"
  sleep 1
done
echo "PostgreSQL is up - executing command"

# Run database migrations/sync
echo "Syncing database..."
node -e "require('./models').sequelize.sync().then(() => { console.log('Database synced successfully'); process.exit(0); }).catch(err => { console.error('Database sync failed:', err); process.exit(1); });"

# Start the application
echo "Starting application..."
exec "$@"