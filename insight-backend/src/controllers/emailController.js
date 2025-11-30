// src/controllers/emailController.js
/**
 * Email Controller
 * HTTP handlers for email CMS operations
 */

import * as emailService from '../services/emailService.js';

/**
 * GET /api/email/templates
 * Get all email templates
 */
export async function handleGetTemplates(req, res, next) {
  try {
    const { status, segment_id } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (segment_id) filters.segment_id = segment_id;

    const templates = await emailService.getAllTemplates(filters);

    res.json({
      status: 'success',
      data: templates,
      count: templates.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/email/templates/:id
 * Get template by ID
 */
export async function handleGetTemplateById(req, res, next) {
  try {
    const { id } = req.params;
    const template = await emailService.getTemplateById(id);

    res.json({
      status: 'success',
      data: template,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/email/templates
 * Create new template
 */
export async function handleCreateTemplate(req, res, next) {
  try {
    const templateData = req.body;
    const template = await emailService.createTemplate(templateData);

    res.status(201).json({
      status: 'success',
      data: template,
      message: 'Template created successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/email/templates/:id
 * Update template
 */
export async function handleUpdateTemplate(req, res, next) {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    console.log(`📝 Updating template: ${id}`);
    console.log('Updates:', JSON.stringify(updates, null, 2));
    
    const template = await emailService.updateTemplate(id, updates);

    res.json({
      status: 'success',
      data: template,
      message: 'Template updated successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/email/templates/:id
 * Delete template
 */
export async function handleDeleteTemplate(req, res, next) {
  try {
    const { id } = req.params;
    const result = await emailService.deleteTemplate(id);

    res.json({
      status: 'success',
      message: result.message,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/email/campaigns
 * Get all campaigns
 */
export async function handleGetCampaigns(req, res, next) {
  try {
    const { status } = req.query;
    const filters = {};

    if (status) filters.status = status;

    const campaigns = await emailService.getAllCampaigns(filters);

    res.json({
      status: 'success',
      data: campaigns,
      count: campaigns.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/email/campaigns/:id
 * Get campaign by ID
 */
export async function handleGetCampaignById(req, res, next) {
  try {
    const { id } = req.params;
    const campaign = await emailService.getCampaignById(id);

    res.json({
      status: 'success',
      data: campaign,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/email/campaigns
 * Create new campaign
 */
export async function handleCreateCampaign(req, res, next) {
  try {
    const campaignData = req.body;
    const campaign = await emailService.createCampaign(campaignData);

    res.status(201).json({
      status: 'success',
      data: campaign,
      message: 'Campaign created successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/email/campaigns/:id
 * Update campaign
 */
export async function handleUpdateCampaign(req, res, next) {
  try {
    const { id } = req.params;
    const updates = req.body;
    const campaign = await emailService.updateCampaign(id, updates);

    res.json({
      status: 'success',
      data: campaign,
      message: 'Campaign updated successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/email/campaigns/:id/stats
 * Get campaign statistics
 */
export async function handleGetCampaignStats(req, res, next) {
  try {
    const { id } = req.params;
    const stats = await emailService.getCampaignStats(id);

    res.json({
      status: 'success',
      data: stats,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
}

export default {
  handleGetTemplates,
  handleGetTemplateById,
  handleCreateTemplate,
  handleUpdateTemplate,
  handleDeleteTemplate,
  handleGetCampaigns,
  handleGetCampaignById,
  handleCreateCampaign,
  handleUpdateCampaign,
  handleGetCampaignStats,
};
