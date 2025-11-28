// src/config/db.js
import dotenv from "dotenv";
import pkg from "pg";

dotenv.config();
const { Pool } = pkg;

// Using Supabase PostgreSQL connection
export const pool = new Pool({
  connectionString: process.env.SUPABASE_DB_URL,
  ssl: {
    rejectUnauthorized: false,
  },
  // Add connection timeout and idle timeout
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 30000,
});

pool.on("error", (err) => {
  console.error("❌ Unexpected error on idle client", err.message);
});

pool.on("connect", () => {
  console.log("✓ Database connection established");
});

export const query = (text, params) => pool.query(text, params);

export default pool;