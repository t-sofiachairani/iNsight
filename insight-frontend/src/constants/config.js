// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// API Endpoints
export const API_ENDPOINTS = {
  // Segmentation
  SEGMENTS: '/api/segmentation/segments',
  SEGMENT_SUMMARY: '/api/segmentation/ai-summary',
  
  // Email
  EMAIL_TEMPLATES: '/api/email/templates',
  EMAIL_CAMPAIGNS: '/api/email/campaigns',
  
  // AI
  AI_IMPROVE_EMAIL: '/api/ai/improve-email',
  
  // Early Warning
  EARLY_WARNING_CUSTOMERS: '/api/early-warning/customers',
  EARLY_WARNING_STATS: '/api/early-warning/stats'
};

// App Configuration
export const APP_CONFIG = {
  APP_NAME: 'iNsight',
  APP_VERSION: '1.0.0',
  APP_DESCRIPTION: 'Customer Analytics & Email Marketing Platform'
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100]
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'insight_auth_token',
  USER_PREFERENCES: 'insight_user_preferences',
  SELECTED_SEGMENT: 'insight_selected_segment'
};
