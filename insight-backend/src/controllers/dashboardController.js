// src/controllers/dashboardController.js
import * as dashboardService from "../services/dashboardService.js";

export const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await dashboardService.getDashboardStats();
    const previousMonth = await dashboardService.getPreviousMonthStats();

    res.json({
      status: "success",
      data: { ...stats, previousMonth },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
