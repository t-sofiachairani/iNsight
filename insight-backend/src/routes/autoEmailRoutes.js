/**
 * src/autoEmailRoutes.js
 * Auto Email Routes
 * API endpoints for automated email interventions
 */

import express from 'express';
import { triggerAutoEmail } from '../controllers/autoEmailController.js';

const router = express.Router();

// Trigger auto email intervention
router.post('/trigger', triggerAutoEmail);

export default router;
