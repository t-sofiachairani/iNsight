/**
 * Database Migration Runner
 * Automatically runs SQL migrations on Supabase
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { supabaseRequest } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Check if migrations table exists
 */
async function ensureMigrationsTable() {
  try {
    const query = `
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        migration_name VARCHAR(255) UNIQUE NOT NULL,
        executed_at TIMESTAMP DEFAULT NOW()
      );
    `;
    
    // Execute via Supabase SQL API
    const response = await fetch(
      `${process.env.SUPABASE_URL}/rest/v1/rpc/exec_sql`,
      {
        method: 'POST',
        headers: {
          'apikey': process.env.SUPABASE_KEY,
          'Authorization': `Bearer ${process.env.SUPABASE_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ query })
      }
    );

    if (!response.ok) {
      // Try alternative: direct SQL via connection string if RPC not available
      console.log('⚠️  SQL RPC not available, using table check...');
    }
  } catch (error) {
    console.log('⚠️  Migrations table check:', error.message);
  }
}

/**
 * Get list of executed migrations
 */
async function getExecutedMigrations() {
  try {
    const result = await supabaseRequest('schema_migrations', {
      select: 'migration_name'
    });
    return result.data?.map(m => m.migration_name) || [];
  } catch (error) {
    // Table might not exist yet
    return [];
  }
}

/**
 * Record migration as executed
 */
async function recordMigration(migrationName) {
  try {
    await supabaseRequest('schema_migrations', {
      method: 'POST',
      body: { migration_name: migrationName }
    });
  } catch (error) {
    console.error(`Failed to record migration ${migrationName}:`, error.message);
  }
}

/**
 * Execute SQL migration file via pg client
 */
async function executeMigrationSQL(sqlContent, migrationName) {
  try {
    const { Client } = await import('pg');
    const client = new Client({
      connectionString: process.env.SUPABASE_DB_URL
    });

    await client.connect();
    
    // Split by semicolon and execute each statement
    const statements = sqlContent
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (const statement of statements) {
      if (statement.trim()) {
        await client.query(statement);
      }
    }

    await client.end();
    return true;
  } catch (error) {
    console.error(`❌ Migration ${migrationName} failed:`, error.message);
    return false;
  }
}

/**
 * Run all pending migrations
 */
export async function runMigrations() {
  console.log('\n🔄 Checking database migrations...');

  try {
    // Ensure migrations table exists
    await ensureMigrationsTable();

    // Get executed migrations
    const executed = await getExecutedMigrations();
    console.log(`✓ ${executed.length} migration(s) already executed`);

    // Get migration files
    const migrationsDir = path.join(__dirname, '../../migrations');
    
    if (!fs.existsSync(migrationsDir)) {
      console.log('⚠️  No migrations folder found');
      return;
    }

    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort();

    if (files.length === 0) {
      console.log('⚠️  No migration files found');
      return;
    }

    // Execute pending migrations
    let newMigrations = 0;
    for (const file of files) {
      const migrationName = file.replace('.sql', '');
      
      if (executed.includes(migrationName)) {
        continue; // Already executed
      }

      console.log(`\n📝 Running migration: ${migrationName}`);
      const filePath = path.join(migrationsDir, file);
      const sqlContent = fs.readFileSync(filePath, 'utf-8');

      const success = await executeMigrationSQL(sqlContent, migrationName);
      
      if (success) {
        await recordMigration(migrationName);
        console.log(`✅ Migration ${migrationName} completed`);
        newMigrations++;
      } else {
        console.log(`❌ Migration ${migrationName} failed - stopping`);
        break;
      }
    }

    if (newMigrations === 0) {
      console.log('✓ Database schema is up to date');
    } else {
      console.log(`\n✅ ${newMigrations} new migration(s) executed successfully`);
    }

  } catch (error) {
    console.error('❌ Migration error:', error.message);
  }
}

export default { runMigrations };
