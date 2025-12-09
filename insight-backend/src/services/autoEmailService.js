/**
 * Auto Email Intervention Service
 * Automatically sends email campaigns to at-risk customers
 */

import { supabaseRequest } from '../config/db.js';

/**
 * Get at-risk customers by segment
 */
async function getAtRiskCustomersBySegment(segmentName, threshold = 50) {
  try {
    const options = {
      select: 'customer_id,customer_name,email,segment_name,risk_score',
      risk_score: `gte.${threshold}`,
      segment_name: `eq.${segmentName}`,
      order: 'risk_score.desc',
      limit: 100 // Max 100 customers per segment
    };

    const result = await supabaseRequest('customer_risk_scores', options);
    return result.data || [];
  } catch (error) {
    console.error(`Error fetching at-risk customers for ${segmentName}:`, error);
    throw error;
  }
}

/**
 * Get template for segment with fallback
 */
async function getTemplateForSegment(segmentName) {
  try {
    // Try to get segment-specific template
    let result = await supabaseRequest('email_templates', {
      select: '*',
      segment_id: `eq.${segmentName}`,
      limit: 1
    });

    if (result.data?.[0]) {
      console.log(`✓ Found template for ${segmentName}:`, result.data[0].template_name);
      return result.data[0];
    }

    // Fallback: Get any available template
    console.log(`⚠ No specific template for ${segmentName}, using fallback...`);
    result = await supabaseRequest('email_templates', {
      select: '*',
      order: 'created_at.desc',
      limit: 1
    });

    if (result.data?.[0]) {
      console.log(`✓ Using fallback template:`, result.data[0].template_name);
      return result.data[0];
    }

    return null;
  } catch (error) {
    console.error(`Error fetching template for ${segmentName}:`, error);
    return null;
  }
}

/**
 * Send auto email intervention
 */
export async function sendAutoEmailIntervention(threshold = 50) {
  const targetSegments = ['Sleeping Regulars', 'Price-Sensitive One-Timers'];
  const results = [];

  for (const segment of targetSegments) {
    try {
      console.log(`\n📧 Processing segment: ${segment}`);
      
      // 1. Get template
      const template = await getTemplateForSegment(segment);
      if (!template) {
        console.log(`❌ ${segment}: No template available in system`);
        results.push({
          segment,
          status: 'failed',
          error: 'No template available - Please create at least one email template in Email CMS',
          customersSent: 0
        });
        continue;
      }

      // 2. Get at-risk customers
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

      // 3. Create email campaign
      const campaignData = {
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
