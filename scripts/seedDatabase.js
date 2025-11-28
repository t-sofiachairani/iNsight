// scripts/seedDatabase.js
/**
 * Seed sample data ke Supabase database
 * Usage: SUPABASE_DB_URL="postgres://..." node scripts/seedDatabase.js
 * Or: cd insight-backend && node ../scripts/seedDatabase.js (menggunakan .env)
 */

import pkg from "pg";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env dari backend
const envPath = path.join(__dirname, "../insight-backend/.env");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const [key, value] = line.split("=");
    if (key && value && !process.env[key]) {
      process.env[key] = value.trim();
    }
  });
}

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.SUPABASE_DB_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

const query = (text, params) => pool.query(text, params);

/**
 * Sample data untuk database
 */
const sampleData = {
  customers: [
    {
      customer_id: "CUST001",
      name: "Budi Santoso",
      email: "budi.santoso@email.com",
      city: "Jakarta",
      age: 35,
    },
    {
      customer_id: "CUST002",
      name: "Siti Nurhaliza",
      email: "siti.nurhaliza@email.com",
      city: "Bandung",
      age: 28,
    },
    {
      customer_id: "CUST003",
      name: "Rudi Hartono",
      email: "rudi.hartono@email.com",
      city: "Surabaya",
      age: 42,
    },
    {
      customer_id: "CUST004",
      name: "Dewi Lestari",
      email: "dewi.lestari@email.com",
      city: "Yogyakarta",
      age: 31,
    },
    {
      customer_id: "CUST005",
      name: "Ari Wijaya",
      email: "ari.wijaya@email.com",
      city: "Medan",
      age: 45,
    },
  ],
  transactions: [
    { customer_id: "CUST001", transaction_date: "2025-11-26", amount: 500000 },
    { customer_id: "CUST001", transaction_date: "2025-11-20", amount: 750000 },
    { customer_id: "CUST001", transaction_date: "2025-11-15", amount: 1250000 },
    { customer_id: "CUST002", transaction_date: "2025-11-24", amount: 650000 },
    { customer_id: "CUST002", transaction_date: "2025-11-18", amount: 550000 },
    { customer_id: "CUST002", transaction_date: "2025-11-10", amount: 780000 },
    { customer_id: "CUST003", transaction_date: "2025-11-27", amount: 1000000 },
    { customer_id: "CUST003", transaction_date: "2025-11-22", amount: 900000 },
    { customer_id: "CUST003", transaction_date: "2025-11-17", amount: 1300000 },
    { customer_id: "CUST004", transaction_date: "2025-10-30", amount: 400000 },
    { customer_id: "CUST004", transaction_date: "2025-10-15", amount: 350000 },
    { customer_id: "CUST005", transaction_date: "2025-08-20", amount: 200000 },
    { customer_id: "CUST005", transaction_date: "2025-07-10", amount: 150000 },
  ],
  rfm_features: [
    {
      customer_id: "CUST001",
      recency: 2,
      frequency: 3,
      monetary: 2500000,
      segment_name: "Champions",
      rfm_score: "555",
      last_purchase_date: "2025-11-26",
    },
    {
      customer_id: "CUST002",
      recency: 4,
      frequency: 3,
      monetary: 1980000,
      segment_name: "Champions",
      rfm_score: "554",
      last_purchase_date: "2025-11-24",
    },
    {
      customer_id: "CUST003",
      recency: 1,
      frequency: 3,
      monetary: 3200000,
      segment_name: "Champions",
      rfm_score: "555",
      last_purchase_date: "2025-11-27",
    },
    {
      customer_id: "CUST004",
      recency: 29,
      frequency: 2,
      monetary: 750000,
      segment_name: "At Risk",
      rfm_score: "312",
      last_purchase_date: "2025-10-30",
    },
    {
      customer_id: "CUST005",
      recency: 100,
      frequency: 2,
      monetary: 350000,
      segment_name: "Lost",
      rfm_score: "112",
      last_purchase_date: "2025-08-20",
    },
  ],
};

/**
 * Insert sample data ke database
 */
async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...\n");

    // Test connection
    console.log("✓ Testing connection...");
    const testConn = await query("SELECT NOW()");
    console.log("✓ Connected to database\n");

    // Insert customers
    console.log("📥 Inserting customers...");
    for (const customer of sampleData.customers) {
      await query(
        `INSERT INTO customers (customer_id, name, email, city, age)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (customer_id) DO UPDATE SET
         name = $2, email = $3, city = $4, age = $5`,
        [
          customer.customer_id,
          customer.name,
          customer.email,
          customer.city,
          customer.age,
        ]
      );
    }
    console.log(`✓ Inserted ${sampleData.customers.length} customers\n`);

    // Insert transactions
    console.log("📥 Inserting transactions...");
    for (const txn of sampleData.transactions) {
      await query(
        `INSERT INTO transactions (customer_id, transaction_date, amount)
         VALUES ($1, $2, $3)`,
        [txn.customer_id, txn.transaction_date, txn.amount]
      );
    }
    console.log(`✓ Inserted ${sampleData.transactions.length} transactions\n`);

    // Insert RFM features
    console.log("📥 Inserting RFM features...");
    for (const rfm of sampleData.rfm_features) {
      await query(
        `INSERT INTO rfm_features (customer_id, recency, frequency, monetary, segment_name, rfm_score, last_purchase_date)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (customer_id) DO UPDATE SET
         recency = $2, frequency = $3, monetary = $4, segment_name = $5, rfm_score = $6, last_purchase_date = $7`,
        [
          rfm.customer_id,
          rfm.recency,
          rfm.frequency,
          rfm.monetary,
          rfm.segment_name,
          rfm.rfm_score,
          rfm.last_purchase_date,
        ]
      );
    }
    console.log(`✓ Inserted ${sampleData.rfm_features.length} RFM features\n`);

    // Verify data
    console.log("✓ Verifying data...\n");

    const customerCount = await query("SELECT COUNT(*) as count FROM customers");
    console.log(`  Total customers: ${customerCount.rows[0].count}`);

    const transactionCount = await query(
      "SELECT COUNT(*) as count FROM transactions"
    );
    console.log(`  Total transactions: ${transactionCount.rows[0].count}`);

    const rfmCount = await query(
      "SELECT COUNT(*) as count FROM rfm_features"
    );
    console.log(`  Total RFM features: ${rfmCount.rows[0].count}`);

    // Show segment summary
    console.log("\n📊 Segment Summary:");
    const segmentSummary = await query(`
      SELECT 
        segment_name,
        COUNT(*) as customer_count,
        ROUND(AVG(recency)::numeric, 2) as avg_recency,
        ROUND(AVG(frequency)::numeric, 2) as avg_frequency,
        ROUND(AVG(monetary)::numeric, 0) as avg_monetary
      FROM rfm_features
      GROUP BY segment_name
      ORDER BY customer_count DESC
    `);

    segmentSummary.rows.forEach((row) => {
      console.log(`  ${row.segment_name}:`);
      console.log(`    - Customers: ${row.customer_count}`);
      console.log(`    - Avg Recency: ${row.avg_recency} days`);
      console.log(`    - Avg Frequency: ${row.avg_frequency} purchases`);
      console.log(`    - Avg Monetary: Rp${row.avg_monetary?.toLocaleString()}`);
    });

    console.log("\n✅ Database seeding completed successfully!\n");

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding database:", error.message);
    console.error("\nFull error:", error);
    await pool.end();
    process.exit(1);
  }
}

// Run seeding
seedDatabase();
