/**
 * Early Warning Service
 * Queries the SQL View directly for performance and pagination
 */

import { supabaseRequest } from '../config/db.js';

/**
 * Get High Risk Customers (Paginated)
 */
export async function getHighRiskCustomers(params = {}) {
  try {
    const page = parseInt(params.page) || 1;
    const limit = parseInt(params.limit) || 20;
    const threshold = parseInt(params.threshold) || 50; // Default threshold 50
    const offset = (page - 1) * limit;

    // Query Options
    const options = {
      select: '*', // Select all columns from the VIEW
      order: 'risk_score.desc', // Urutkan dari risiko tertinggi
      limit: limit,
      offset: offset,
      returnCount: true, // Minta db.js mengembalikan total row count
      
      // Filter Logic: Ambil yang scorenya >= threshold
      // Syntax PostgREST: risk_score=gte.50
      risk_score: `gte.${threshold}` 
    };

    // Filter by Segment name if provided
    if (params.segment_name) {
      options.segment_name = `eq.${params.segment_name}`;
    }

    // Request ke SQL VIEW 'customer_risk_scores'
    const result = await supabaseRequest('customer_risk_scores', options);

    return {
      data: result.data || [],
      total: result.count || 0,
      page: page,
      limit: limit,
      total_pages: Math.ceil((result.count || 0) / limit)
    };

  } catch (error) {
    console.error('❌ Error in getHighRiskCustomers:', error.message);
    throw error;
  }
}

export default {
  getHighRiskCustomers,
};
