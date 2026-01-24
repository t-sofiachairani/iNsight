// src/routes/segmentationRoutes.js

import { Router } from "express";
import {
  handleGetSegments,
  handleGetSegmentCustomers,
} from "../controllers/segmentationController.js";

const router = Router();

router.get("/segments", handleGetSegments);
router.get("/segments/:name/customers", handleGetSegmentCustomers);


export default router;