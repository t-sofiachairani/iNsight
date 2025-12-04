// src/routes/earlyWarningRoutes.js

/**
 * Early Warning Routes
 * API endpoints for churn monitoring system
 */

import { Router } from 'express';
import * as earlyWarningController from '../controllers/earlyWarningController.js';

const router = Router();

// Endpoint utama: GET /api/early-warning
router.get('/', earlyWarningController.handleGetHighRiskCustomers);

export default router;
