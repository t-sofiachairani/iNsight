/**
 * EARLY WARNING SERVICE
 *
 * Service untuk ambil data customer berisiko tinggi dan kirim email manual
 * Database View: customer_risk_scores (auto-calculate risk score)
 */

import { supabaseRequest } from '../config/db.js';

/**
 * Ambil daftar customer berisiko tinggi dengan pagination
 *
 * @param {Object} params - { page, limit, threshold, segment_name }
 * @returns {Object} { data, total, page, limit, total_pages }
 */
export async function getHighRiskCustomers(params = {}) {
  try {
    const page = parseInt(params.page) || 1;
    const limit = parseInt(params.limit) || 20;
    const threshold = parseInt(params.threshold) || 50;
    const offset = (page - 1) * limit;

    const options = {
      select: '*',
      order: 'risk_score.desc',
      limit: limit,
      offset: offset,
      returnCount: true,
      risk_score: `gte.${threshold}`
    };

    // Filter by segment (optional)
    if (params.segment_name) {
      options.segment_name = `eq.${params.segment_name}`;
    }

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

/**
 * Kirim email intervention manual ke satu customer
 * Dipanggil dari tombol "Send" di tabel
 *
 * Workflow:
 * 1. Cari customer dari view
 * 2. Ambil template sesuai segmen
 * 3. Log ke email_logs
 *
 * @param {string} customerId - ID customer
 * @param {string} customerEmail - Email customer
 * @returns {Object} { success, customer_name, template_name, segment }
 */
export async function sendManualIntervention(customerId, customerEmail) {
  try {
    // 1. Ambil data customer
    const customerData = await supabaseRequest('customer_risk_scores', {
      select: '*',
      customer_id: `eq.${customerId}`,
      limit: 1
    });

    if (!customerData || customerData.length === 0) {
      throw new Error(`Customer not found: ${customerId}`);
    }

    const customer = customerData[0];
    const segmentName = customer.segment_name;

    // 2. Cari template
    const templates = await supabaseRequest('email_templates', {
      select: '*',
      segment_id: `eq.${segmentName}`,
      status: 'eq.active',
      limit: 1
    });

    if (!templates || templates.length === 0) {
      throw new Error(`No active template found for segment: ${segmentName}`);
    }

    const template = templates[0];

    // 3. Log ke database (optional)
    try {
      const logData = {
        campaign_id: `manual_${Date.now()}`,
        customer_id: customerId,
        status: 'sent',
        sent_at: new Date().toISOString()
      };

      await supabaseRequest('email_logs', {
        method: 'POST',
        body: logData
      });
    } catch (logError) {
      console.warn('Failed to create email log:', logError.message);
    }

    return {
      success: true,
      customer_name: customer.name,
      template_name: template.template_name,
      segment: segmentName
    };

  } catch (error) {
    console.error('Error in sendManualIntervention:', error.message);
    throw error;
  }
}

export default {
  getHighRiskCustomers,
  sendManualIntervention,
};
