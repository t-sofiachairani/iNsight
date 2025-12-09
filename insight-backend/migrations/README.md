# Database Migrations

This folder contains SQL migration files that are automatically executed when the server starts.

## How it Works

1. **Auto-Execution**: Migrations run automatically on server start
2. **One-Time Only**: Each migration is executed only once (tracked in `schema_migrations` table)
3. **Sequential**: Migrations are executed in alphabetical order (use numeric prefixes)

## Migration File Format

```
<number>_<description>.sql
```

Example: `001_initial_schema.sql`

## Existing Migrations

- **001_initial_schema.sql** - Creates all core tables:
  - customers
  - transactions
  - rfm_features
  - segments
  - email_templates
  - email_campaigns
  - customer_risk_scores (view)
  - schema_migrations (tracking)

## Adding New Migrations

1. Create new SQL file with next number: `002_add_new_feature.sql`
2. Write SQL statements (CREATE, ALTER, INSERT, etc.)
3. Restart server - migration runs automatically
4. Migration is recorded in `schema_migrations` table

## Example Migration

```sql
-- Migration: Add user preferences
-- Description: Add preferences column to customers table

ALTER TABLE customers
ADD COLUMN IF NOT EXISTS preferences JSONB DEFAULT '{}';

CREATE INDEX IF NOT EXISTS idx_customers_preferences
ON customers USING GIN(preferences);
```

## Migration Status

Check which migrations have been executed:

```sql
SELECT * FROM schema_migrations ORDER BY executed_at DESC;
```

## Rollback

Migrations do NOT auto-rollback. To rollback:

1. Write reverse SQL manually
2. Execute via Supabase SQL Editor
3. Delete migration record from `schema_migrations` table

## Best Practices

- ✅ Use `IF NOT EXISTS` for idempotent migrations
- ✅ Use descriptive migration names
- ✅ Test migrations on dev database first
- ✅ Keep migrations small and focused
- ❌ Don't modify existing migration files
- ❌ Don't delete migration records manually (unless rollback)

## Connection

Migrations use `SUPABASE_DB_URL` from `.env` to connect directly to PostgreSQL.

Make sure your `.env` has:

```env
SUPABASE_DB_URL=postgresql://postgres:[password]@[host]:5432/postgres
```
