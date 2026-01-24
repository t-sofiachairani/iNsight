/**
 * src/controllers/autoEmailController.js
 * Auto Email Controller
 * Handles auto email intervention requests
 */

import { sendAutoEmailIntervention } from '../services/autoEmailService.js';

/**
 * POST /api/auto-email/trigger
 * Trigger auto email intervention for at-risk customers
 */
export async function triggerAutoEmail(req, res) {
  try {
    const { threshold = 50 } = req.body;

    console.log(`🚀 Triggering auto email intervention (threshold: ${threshold})...`);

    const results = await sendAutoEmailIntervention(threshold);

    const totalSent = results.reduce((sum, r) => sum + r.customersSent, 0);
    const successCount = results.filter(r => r.status === 'success').length;

    return res.json({
      status: 'success',
      message: `Auto email intervention completed. ${totalSent} emails sent to ${successCount} segments.`,
      data: {
        results,
        summary: {
          totalEmailsSent: totalSent,
          successfulSegments: successCount,
          failedSegments: results.filter(r => r.status === 'failed').length
        }
      }
    });

  } catch (error) {
    console.error('Auto email intervention error:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to trigger auto email intervention'
    });
  }
}
