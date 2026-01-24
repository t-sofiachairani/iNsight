/**
 * # src/controllers/earlyWarningController.js
 * EARLY WARNING CONTROLLER
 *
 * HTTP handlers untuk Early Warning System API
 * Layer antara Routes dan Services
 */

import * as earlyWarningService from '../services/earlyWarningService.js';

/**
 * GET /api/early-warning
 * Ambil daftar customer berisiko tinggi
 *
 * Query params: page, limit, threshold, segment
 */
export async function handleGetHighRiskCustomers(req, res, next) {
  try {
    const { page, limit, threshold, segment } = req.query;

    const result = await earlyWarningService.getHighRiskCustomers({
      page,
      limit,
      threshold,
      segment_name: segment
    });

    res.json({
      status: 'success',
      data: result.data,
      meta: {
        page: result.page,
        limit: result.limit,
        total_data: result.total,
        total_pages: result.total_pages
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/early-warning/send
 * Kirim email manual ke satu customer
 *
 * Body: { customer_id, email }
 */
export async function handleSendIntervention(req, res, next) {
  try {
    const { customer_id, email } = req.body;

    // Validasi input
    if (!customer_id || !email) {
      return res.status(400).json({
        status: 'error',
        message: 'customer_id and email are required'
      });
    }

    const result = await earlyWarningService.sendManualIntervention(customer_id, email);

    res.json({
      status: 'success',
      message: `Email sent successfully to ${result.customer_name}`,
      data: result,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    next(error);
  }
}

export default {
  handleGetHighRiskCustomers,
  handleSendIntervention,
};
