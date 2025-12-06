import axios from '../libs/axios';

const BASE_URL = '/api/early-warning';

export const earlyWarningApi = {
  /**
   * Get High Risk Customers with Pagination
   * params: { page, limit, threshold, segment }
   */
  getHighRiskCustomers: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const url = queryParams ? `${BASE_URL}?${queryParams}` : BASE_URL;
    
    const response = await axios.get(url);
    return response.data; 
  },

  sendIntervention: async (payload) => {
    const response = await axios.post(`${BASE_URL}/send`, payload);
    return response.data;
  }
};

export default earlyWarningApi;
