// src/controllers/earlyWarningController.js

/**
 * Early Warning Controller
 * HTTP handlers for churn prediction operations
 */

import * as earlyWarningService from '../services/earlyWarningService.js';

/**
 * GET /api/early-warning
 * Get high risk customers list
 */
export async function handleGetHighRiskCustomers(req, res, next) {
  try {
    const { segment } = req.query;
    const filters = {};

    if (segment) filters.segment_name = segment;

    // Panggil service untuk hitung risiko
    const riskData = await earlyWarningService.getHighRiskCustomers(filters);

    res.json({
      status: 'success',
      data: riskData,
      count: riskData.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    // Pass error ke middleware errorHandler di app.js
    next(error);
  }
}

export default {
  handleGetHighRiskCustomers,
};
