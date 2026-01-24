/**
 * src/dashboardRoutes.js
 * Dashboard Routes
 */

import express from 'express';
import * as dashboardController from '../controllers/dashboardController.js';

const router = express.Router();

// GET /api/dashboard/stats - Get dashboard overview statistics
router.get('/stats', dashboardController.getDashboardStats);

export default router;
