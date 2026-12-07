
#!/bin/bash
set -e

echo "Waiting for PostgreSQL..."

until pg_isready -h "$POSTGRES_HOST" -p "$POSTGRES_PORT" \
  -U "$POSTGRES_USER" -d "$POSTGRES_DB"; do
  sleep 2
done

export PGPASSWORD="$POSTGRES_PASSWORD"

# Create migration history table
psql -v ON_ERROR_STOP=1 \
  -h "$POSTGRES_HOST" \
  -p "$POSTGRES_PORT" \
  -U "$POSTGRES_USER" \
  -d "$POSTGRES_DB" \
  -c "CREATE TABLE IF NOT EXISTS schema_migrations (
    filename VARCHAR(255) PRIMARY KEY,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );"

for file in /migrations/[0-9]*.sql; do
  [ -f "$file" ] || continue

  filename=$(basename "$file")

  applied=$(psql -t -A \
    -h "$POSTGRES_HOST" \
    -p "$POSTGRES_PORT" \
    -U "$POSTGRES_USER" \
    -d "$POSTGRES_DB" \
    -c "SELECT EXISTS (
      SELECT 1 FROM schema_migrations WHERE filename = '$filename'
    );")

  if [ "$applied" = "t" ]; then
    echo "Skipping: $filename"
    continue
  fi

  echo "Applying: $filename"

  # Run migration and tracking insert in one transaction
  psql -v ON_ERROR_STOP=1 \
    --single-transaction \
    -h "$POSTGRES_HOST" \
    -p "$POSTGRES_PORT" \
    -U "$POSTGRES_USER" \
    -d "$POSTGRES_DB" \
    -f "$file" \
    -c "INSERT INTO schema_migrations (filename) VALUES ('$filename');"

  echo "Applied successfully: $filename"
done

echo "All migrations completed."
