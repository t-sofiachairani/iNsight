/**
 * Dashboard API Client
 */

import axios from '../libs/axios';

export const dashboardApi = {
  /**
   * Get dashboard statistics
   */
  getStats: async () => {
    const response = await axios.get('/dashboard/stats');
    return response.data;
  }
};
