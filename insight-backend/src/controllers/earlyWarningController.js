// src/controllers/earlyWarningController.js

import * as earlyWarningService from '../services/earlyWarningService.js';

/**
 * GET /api/early-warning
 * Query Params: page, limit, threshold, segment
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
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export default {
  handleGetHighRiskCustomers,
};
