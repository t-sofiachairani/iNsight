import {
  getSegmentsSummary,
  getSegmentCustomers,
} from '../services/segmentationService.js';

/**
 * GET /api/segments
 * Get all segments with summary statistics
 */
export async function handleGetSegments(req, res, next) {
  try {
    const segments = await getSegmentsSummary();

    return res.json({
      status: 'success',
      data: segments,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error('❌ Error in handleGetSegments:', err.message);
    next(err);
  }
}

/**
 * GET /api/segments/:name/customers
 * Get all customers in a specific segment
 */
export async function handleGetSegmentCustomers(req, res, next) {
  try {
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        status: 'error',
        message: 'Segment name is required',
      });
    }

    const customers = await getSegmentCustomers(name);

    return res.json({
      status: 'success',
      segment: name,
      data: customers,
      count: customers.length,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error(`❌ Error in handleGetSegmentCustomers (${req.params.name}):`, err.message);
    next(err);
  }
}
