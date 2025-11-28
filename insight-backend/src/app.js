// src/app.js
import express from "express";
import cors from "cors";
import segmentationRoutes from "./routes/segmentationRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "insight-backend" });
});

// API routes
app.use("/api", segmentationRoutes);

export default app;
