// src/app.js
import express from "express";
import cors from "cors";
import segmentationRoutes from "./routes/segmentationRoutes.js";
import emailRoutes from "./routes/emailRoutes.js";
import earlyWarningRoutes from "./routes/earlyWarningRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import autoEmailRoutes from "./routes/autoEmailRoutes.js";
import { errorHandler } from "./middleware/index.js";

import aiRoutes from "./routes/ai.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "insight-backend" });
});

// API routes
app.use("/api", segmentationRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/early-warning", earlyWarningRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auto-email", autoEmailRoutes);
app.use("/api/ai", aiRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;
