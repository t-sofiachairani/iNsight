/**
 * Dashboard Controller
 */

import * as dashboardService from '../services/dashboardService.js';

/**
 * Get dashboard overview statistics
 * GET /api/dashboard/stats
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await dashboardService.getDashboardStats();
    const previousMonth = await dashboardService.getPreviousMonthStats();

    res.json({
      status: 'success',
      data: {
        ...stats,
        previousMonth
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    next(error);
  }
};
