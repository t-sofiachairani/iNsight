// src/server.js
import app from "./app.js";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || "development";

app.listen(PORT, () => {
  console.log("\nInsight Backend Server Started");
  console.log(`\nEnvironment: ${NODE_ENV}`);
  console.log(`URL: http://localhost:${PORT}`);
  console.log(`Supabase: ${process.env.SUPABASE_URL || "Not configured"}`);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});
