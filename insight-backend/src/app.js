// src/app.js
import express from "express";
import cors from "cors";
import segmentationRoutes from "./routes/segmentationRoutes.js";
import { errorHandler } from "./middleware/index.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "insight-backend" });
});

// API routes
app.use("/api", segmentationRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
