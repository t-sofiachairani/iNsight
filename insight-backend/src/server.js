// src/server.js
import app from "./app.js";
import dotenv from "dotenv";
import { runMigrations } from "./config/migrations.js";

dotenv.config();

const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || "development";

// Run migrations before starting server
runMigrations().then(() => {
  app.listen(PORT, () => {
    console.log("\nInsight Backend Server Started");
    console.log(`\nEnvironment: ${NODE_ENV}`);
    console.log(`URL: http://localhost:${PORT}`);
    console.log(`Supabase: ${process.env.SUPABASE_URL || "Not configured"}`);
  });
}).catch(error => {
  console.error("Failed to run migrations:", error);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});
