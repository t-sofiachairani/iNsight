// src/routes/earlyWarningRoutes.js

/**
 * Early Warning Routes
 * API endpoints for churn monitoring system
 */

import { Router } from 'express';
import * as earlyWarningController from '../controllers/earlyWarningController.js';

const router = Router();

// Endpoint: GET /api/early-warning?page=1&limit=20&threshold=50
router.get('/', earlyWarningController.handleGetHighRiskCustomers);

// Endpoint: POST /api/early-warning/send
// Body: { customer_id, email }
router.post('/send', earlyWarningController.handleSendIntervention);

export default router;
