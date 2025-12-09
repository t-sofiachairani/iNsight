// src/api/emailApi.js
/**
 * Email CMS API Client
 */

import axios from '../libs/axios';

const BASE_URL = 'http://localhost:4000/api/email';

// Template APIs
export const emailTemplateApi = {
  /**
   * Get all templates
   */
  getAll: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const url = params ? `${BASE_URL}/templates?${params}` : `${BASE_URL}/templates`;
    const response = await axios.get(url);
    return response.data;
  },

  /**
   * Get template by ID
   */
  getById: async (id) => {
    const response = await axios.get(`${BASE_URL}/templates/${id}`);
    return response.data;
  },

  /**
   * Create new template
   */
  create: async (data) => {
    const response = await axios.post(`${BASE_URL}/templates`, data);
    return response.data;
  },

  /**
   * Update template
   */
  update: async (id, data) => {
    const response = await axios.patch(`${BASE_URL}/templates/${id}`, data);
    return response.data;
  },

  /**
   * Delete template
   */
  delete: async (id) => {
    const response = await axios.delete(`${BASE_URL}/templates/${id}`);
    return response.data;
  },
};

// Campaign APIs
export const emailCampaignApi = {
  /**
   * Get all campaigns
   */
  getAll: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const url = params ? `${BASE_URL}/campaigns?${params}` : `${BASE_URL}/campaigns`;
    const response = await axios.get(url);
    return response.data;
  },

  /**
   * Get campaign by ID
   */
  getById: async (id) => {
    const response = await axios.get(`${BASE_URL}/campaigns/${id}`);
    return response.data;
  },

  /**
   * Create new campaign
   */
  create: async (data) => {
    const response = await axios.post(`${BASE_URL}/campaigns`, data);
    return response.data;
  },

  /**
   * Update campaign
   */
  update: async (id, data) => {
    const response = await axios.patch(`${BASE_URL}/campaigns/${id}`, data);
    return response.data;
  },

  /**
   * Get campaign statistics
   */
  getStats: async (id) => {
    const response = await axios.get(`${BASE_URL}/campaigns/${id}/stats`);
    return response.data;
  },
};

export default {
  templates: emailTemplateApi,
  campaigns: emailCampaignApi,
};

// AI API for email improvement
export const emailAiApi = {
  /**
   * Improve email content with AI
   */
  improveContent: async (data) => {
    const response = await axios.post('http://localhost:4000/api/ai/improve-email', data);
    return response.data;
  },
};
