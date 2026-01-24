import dotenv from "dotenv";
import pg from "pg";

dotenv.config();
const { Pool } = pg;

const DB_URL = process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;
if (!DB_URL) throw new Error("Missing SUPABASE_DB_URL (or DATABASE_URL) in .env");

export const pool = new Pool({
  connectionString: DB_URL,
  ssl: { rejectUnauthorized: false },
  // kalau IPv6 timeout:
  // family: 4,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
});

export async function query(text, params = []) {
  return pool.query(text, params);
}

export async function getClient() {
  return pool.connect();
}