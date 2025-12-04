import axios from '../libs/axios';

const BASE_URL = '/api/early-warning';

export const earlyWarningApi = {
  getHighRiskCustomers: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const url = params ? `${BASE_URL}?${params}` : BASE_URL;
    const response = await axios.get(url);
    return response.data;
  },

  sendIntervention: async (payload) => {
    const response = await axios.post(`${BASE_URL}/send`, payload);
    return response.data;
  }
};

export default earlyWarningApi;
