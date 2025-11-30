// src/routes/emailRoutes.js
/**
 * Email CMS Routes
 * API endpoints for email templates and campaigns
 */

import express from 'express';
import * as emailController from '../controllers/emailController.js';

const router = express.Router();

// Template routes
router.get('/templates', emailController.handleGetTemplates);
router.get('/templates/:id', emailController.handleGetTemplateById);
router.post('/templates', emailController.handleCreateTemplate);
router.patch('/templates/:id', emailController.handleUpdateTemplate);
router.delete('/templates/:id', emailController.handleDeleteTemplate);

// Campaign routes
router.get('/campaigns', emailController.handleGetCampaigns);
router.get('/campaigns/:id', emailController.handleGetCampaignById);
router.post('/campaigns', emailController.handleCreateCampaign);
router.patch('/campaigns/:id', emailController.handleUpdateCampaign);
router.get('/campaigns/:id/stats', emailController.handleGetCampaignStats);

export default router;
