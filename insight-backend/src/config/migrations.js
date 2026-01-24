import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getClient } from "./db.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function ensureMigrationsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      migration_name VARCHAR(255) UNIQUE NOT NULL,
      executed_at TIMESTAMP DEFAULT NOW()
    );
  `);
}

async function getExecuted(client) {
  const res = await client.query(`SELECT migration_name FROM schema_migrations;`);
  return new Set(res.rows.map((r) => r.migration_name));
}

async function record(client, name) {
  await client.query(
    `INSERT INTO schema_migrations (migration_name) VALUES ($1) ON CONFLICT DO NOTHING;`,
    [name]
  );
}

export async function runMigrations() {
  console.log("\n🔄 Checking database migrations...");
  const client = await getClient();

  try {
    await ensureMigrationsTable(client);

    const executed = await getExecuted(client);
    console.log(`✓ ${executed.size} migration(s) already executed`);

    const migrationsDir = path.join(__dirname, "../../migrations");
    const files = fs.existsSync(migrationsDir)
      ? fs.readdirSync(migrationsDir).filter((f) => f.endsWith(".sql")).sort()
      : [];

    let ran = 0;

    for (const file of files) {
      const name = file.replace(".sql", "");
      if (executed.has(name)) continue;

      console.log(`\n📝 Running migration: ${name}`);
      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf-8");

      await client.query("BEGIN");
      try {
        await client.query(sql);
        await record(client, name);
        await client.query("COMMIT");
        console.log(`✅ Migration ${name} completed`);
        ran++;
      } catch (e) {
        await client.query("ROLLBACK");
        console.log(`❌ Migration ${name} failed: ${e.message}`);
        throw e;
      }
    }

    if (ran === 0) console.log("✓ Database schema is up to date");
    else console.log(`\n✅ ${ran} new migration(s) executed successfully`);
  } finally {
    client.release();
  }
}