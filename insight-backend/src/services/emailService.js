// src/services/emailService.js
/**
 * Email Service - Email CMS Operations
 * CRUD operations for email templates and campaigns
 */

import { supabaseRequest } from '../config/db.js';
import EmailTemplate from '../models/EmailTemplate.js';
import EmailCampaign from '../models/EmailCampaign.js';

/**
 * Get all email templates
 */
export async function getAllTemplates(filters = {}) {
  try {
    const options = {
      select: '*',
      order: 'created_at.desc',
    };

    // Apply filters
    if (filters.status) {
      options.status = `eq.${filters.status}`;
    }
    if (filters.segment_id) {
      options.segment_id = `eq.${filters.segment_id}`;
    }

    const data = await supabaseRequest('email_templates', options);

    return data.map((template) => new EmailTemplate(template).toJSON());
  } catch (error) {
    console.error('❌ Error in getAllTemplates:', error.message);
    throw error;
  }
}

/**
 * Get template by ID
 */
export async function getTemplateById(templateId) {
  try {
    const data = await supabaseRequest('email_templates', {
      select: '*',
      template_id: `eq.${templateId}`,
    });

    if (!data || data.length === 0) {
      throw new Error(`Template not found: ${templateId}`);
    }

    return new EmailTemplate(data[0]).toJSON();
  } catch (error) {
    console.error(`❌ Error in getTemplateById (${templateId}):`, error.message);
    throw error;
  }
}

/**
 * Create new email template
 */
export async function createTemplate(templateData) {
  try {
    const template = new EmailTemplate(templateData);
    const validation = template.validate();

    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    // Generate ID if not provided
    if (!template.template_id) {
      template.template_id = `template_${Date.now()}`;
    }

    const data = await supabaseRequest('email_templates', {
      method: 'POST',
      body: {
        template_id: template.template_id,
        template_name: template.template_name,
        subject: template.subject,
        body: template.body,
        segment_id: template.segment_id,
        status: template.status,
        created_by: template.created_by,
        tags: template.tags,
      },
    });

    return new EmailTemplate(data[0]).toJSON();
  } catch (error) {
    console.error('❌ Error in createTemplate:', error.message);
    throw error;
  }
}

/**
 * Update email template
 */
export async function updateTemplate(templateId, updates) {
  try {
    console.log(`🔄 Attempting to update template: ${templateId}`);
    
    // First check if template exists
    const existing = await supabaseRequest('email_templates', {
      method: 'GET',
      template_id: `eq.${templateId}`,
    });
    
    if (!existing || existing.length === 0) {
      throw new Error(`Template not found: ${templateId}`);
    }
    
    console.log(`✅ Template found, applying updates`);
    
    const data = await supabaseRequest('email_templates', {
      method: 'PATCH',
      template_id: `eq.${templateId}`,
      body: {
        ...updates,
        updated_at: new Date().toISOString(),
      },
    });

    if (!data || data.length === 0) {
      throw new Error(`Update failed for template: ${templateId}`);
    }

    return new EmailTemplate(data[0]).toJSON();
  } catch (error) {
    console.error(`❌ Error in updateTemplate (${templateId}):`, error.message);
    throw error;
  }
}

/**
 * Delete email template
 */
export async function deleteTemplate(templateId) {
  try {
    console.log(`🗑️  Attempting to delete template: ${templateId}`);
    
    // First check if template exists
    const existing = await supabaseRequest('email_templates', {
      method: 'GET',
      template_id: `eq.${templateId}`,
    });
    
    if (!existing || existing.length === 0) {
      throw new Error(`Template not found: ${templateId}`);
    }
    
    console.log(`✅ Template found, deleting...`);
    
    await supabaseRequest('email_templates', {
      method: 'DELETE',
      template_id: `eq.${templateId}`,
    });

    return { success: true, message: 'Template deleted successfully' };
  } catch (error) {
    console.error(`❌ Error in deleteTemplate (${templateId}):`, error.message);
    throw error;
  }
}

/**
 * Get all campaigns
 */
export async function getAllCampaigns(filters = {}) {
  try {
    const options = {
      select: '*',
      order: 'created_at.desc',
    };

    if (filters.status) {
      options.status = `eq.${filters.status}`;
    }

    const data = await supabaseRequest('email_campaigns', options);

    return data.map((campaign) => new EmailCampaign(campaign).toJSON());
  } catch (error) {
    console.error('❌ Error in getAllCampaigns:', error.message);
    throw error;
  }
}

/**
 * Get campaign by ID
 */
export async function getCampaignById(campaignId) {
  try {
    const data = await supabaseRequest('email_campaigns', {
      select: '*',
      campaign_id: `eq.${campaignId}`,
    });

    if (!data || data.length === 0) {
      throw new Error(`Campaign not found: ${campaignId}`);
    }

    return new EmailCampaign(data[0]).toJSON();
  } catch (error) {
    console.error(`❌ Error in getCampaignById (${campaignId}):`, error.message);
    throw error;
  }
}

/**
 * Create new campaign
 */
export async function createCampaign(campaignData) {
  try {
    const campaign = new EmailCampaign(campaignData);
    const validation = campaign.validate();

    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    if (!campaign.campaign_id) {
      campaign.campaign_id = `campaign_${Date.now()}`;
    }

    const data = await supabaseRequest('email_campaigns', {
      method: 'POST',
      body: {
        campaign_id: campaign.campaign_id,
        campaign_name: campaign.campaign_name,
        template_id: campaign.template_id,
        segment_id: campaign.segment_id,
        status: campaign.status,
        scheduled_at: campaign.scheduled_at,
      },
    });

    return new EmailCampaign(data[0]).toJSON();
  } catch (error) {
    console.error('❌ Error in createCampaign:', error.message);
    throw error;
  }
}

/**
 * Update campaign
 */
export async function updateCampaign(campaignId, updates) {
  try {
    const data = await supabaseRequest('email_campaigns', {
      method: 'PATCH',
      campaign_id: `eq.${campaignId}`,
      body: {
        ...updates,
        updated_at: new Date().toISOString(),
      },
    });

    if (!data || data.length === 0) {
      throw new Error(`Campaign not found: ${campaignId}`);
    }

    return new EmailCampaign(data[0]).toJSON();
  } catch (error) {
    console.error(`❌ Error in updateCampaign (${campaignId}):`, error.message);
    throw error;
  }
}

/**
 * Get campaign statistics
 */
export async function getCampaignStats(campaignId) {
  try {
    const campaign = await getCampaignById(campaignId);

    // Get email logs for this campaign
    const logs = await supabaseRequest('email_logs', {
      select: '*',
      campaign_id: `eq.${campaignId}`,
    });

    const stats = {
      ...campaign,
      details: {
        delivered: logs.filter((l) => l.status === 'delivered').length,
        bounced: logs.filter((l) => l.status === 'bounced').length,
        failed: logs.filter((l) => l.status === 'failed').length,
        opened: logs.filter((l) => l.opened_at !== null).length,
        clicked: logs.filter((l) => l.clicked_at !== null).length,
      },
    };

    return stats;
  } catch (error) {
    console.error(`❌ Error in getCampaignStats (${campaignId}):`, error.message);
    throw error;
  }
}

export default {
  getAllTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  getAllCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  getCampaignStats,
};
