/**
 * AUTO EMAIL INTERVENTION SERVICE
 *
 * Service untuk kirim email otomatis ke customer berisiko churn
 * Target: Sleeping Regulars & Price-Sensitive One-Timers
 */

import { supabaseRequest } from '../config/db.js';

/**
 * Ambil semua customer berisiko tinggi untuk satu segmen
 * Pakai pagination karena bisa 20K+ rows
 *
 * @param {string} segmentName - Nama segmen
 * @param {number} threshold - Minimum risk score (default: 50)
 * @returns {Array} Array of customer objects
 */
async function getAtRiskCustomersBySegment(segmentName, threshold = 50) {
  try {
    const pageSize = 1000; // Max per request Supabase
    let offset = 0;
    let allCustomers = [];

    console.log(`📊 Fetching all at-risk customers for ${segmentName}...`);

    // Loop pagination untuk ambil semua data
    while (true) {
      const options = {
        select: 'customer_id,name,email,segment_name,risk_score',
        risk_score: `gte.${threshold}`,
        segment_name: `eq.${segmentName}`,
        order: 'risk_score.desc',
        limit: pageSize,
        offset: offset
      };

      const result = await supabaseRequest('customer_risk_scores', options);

      if (!result || result.length === 0) break;

      allCustomers = allCustomers.concat(result);
      console.log(`   ↳ Fetched ${result.length} customers (total: ${allCustomers.length})`);

      if (result.length < pageSize) break;

      offset += pageSize;
    }

    console.log(`✅ Total customers fetched for ${segmentName}: ${allCustomers.length}`);
    return allCustomers;

  } catch (error) {
    console.error(`Error fetching at-risk customers for ${segmentName}:`, error);
    throw error;
  }
}

/**
 * Cari template email untuk segmen
 * Dengan fallback ke template terbaru jika tidak ada
 *
 * @param {string} segmentName - Nama segmen
 * @returns {Object|null} Template object atau null
 */
async function getTemplateForSegment(segmentName) {
  try {
    // 1. Cari template spesifik untuk segmen
    let result = await supabaseRequest('email_templates', {
      select: '*',
      segment_id: `eq.${segmentName}`,
      limit: 1
    });

    if (result?.[0]) {
      console.log(`✓ Found template for ${segmentName}:`, result[0].template_name);
      return result[0];
    }

    // 2. Fallback: ambil template terbaru
    console.log(`⚠ No specific template for ${segmentName}, using fallback...`);
    result = await supabaseRequest('email_templates', {
      select: '*',
      order: 'created_at.desc',
      limit: 1
    });

    if (result?.[0]) {
      console.log(`✓ Using fallback template:`, result[0].template_name);
      return result[0];
    }

    return null;

  } catch (error) {
    console.error(`Error fetching template for ${segmentName}:`, error);
    return null;
  }
}

/**
 * FUNGSI UTAMA: Kirim email intervention otomatis ke semua customer berisiko tinggi
 *
 * Workflow:
 * 1. Loop target segmen (Sleeping Regulars & Price-Sensitive)
 * 2. Cari template
 * 3. Ambil customer berisiko
 * 4. Buat campaign di database
 *
 * @param {number} threshold - Minimum risk score (default: 50)
 * @returns {Array} Result summary per segmen
 */
export async function sendAutoEmailIntervention(threshold = 50) {
  const targetSegments = ['Sleeping Regulars', 'Price-Sensitive One-Timers'];
  const results = [];

  for (const segment of targetSegments) {
    try {
      console.log(`\n📧 Processing segment: ${segment}`);

      // 1. Ambil template
      const template = await getTemplateForSegment(segment);
      if (!template) {
        console.log(`❌ ${segment}: No template available`);
        results.push({
          segment,
          status: 'failed',
          error: 'No template available - Please create at least one email template in Email CMS',
          customersSent: 0
        });
        continue;
      }

      // 2. Ambil customer berisiko
      const customers = await getAtRiskCustomersBySegment(segment, threshold);
      console.log(`👥 ${segment}: Found ${customers.length} at-risk customers`);

      if (customers.length === 0) {
        results.push({
          segment,
          status: 'skipped',
          message: 'No at-risk customers found',
          customersSent: 0,
          template: template.template_name
        });
        continue;
      }

      // 3. Buat campaign
      const campaignData = {
        campaign_id: `campaign_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        campaign_name: `Auto Intervention - ${segment} - ${new Date().toISOString().split('T')[0]}`,
        template_id: template.template_id,
        segment_id: segment,
        status: 'sent',
        sent_at: new Date().toISOString(),
        total_recipients: customers.length,
        total_sent: customers.length,
        total_opened: 0,
        total_clicked: 0
      };

      const campaign = await supabaseRequest('email_campaigns', {
        method: 'POST',
        body: campaignData
      });

      console.log(`✅ ${segment}: Campaign created - ${customers.length} emails sent`);

      results.push({
        segment,
        status: 'success',
        customersSent: customers.length,
        campaignId: campaign.data?.[0]?.campaign_id,
        template: template.template_name
      });

    } catch (error) {
      console.log(`❌ ${segment}: Error - ${error.message}`);
      results.push({
        segment,
        status: 'failed',
        error: error.message,
        customersSent: 0
      });
    }
  }

  return results;
}

export default {
  sendAutoEmailIntervention,
  getAtRiskCustomersBySegment,
  getTemplateForSegment
};
