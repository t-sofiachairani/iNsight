// src/controllers/segmentationController.js
import {
  getSegmentsSummary,
  getSegmentCustomers,
} from "../services/segmentationService.js";

/**
 * GET /api/segments
 */
export async function handleGetSegments(req, res) {
  try {
    const segments = await getSegmentsSummary();

    return res.json({
      status: "success",
      data: segments,
    });
  } catch (err) {
    console.error("Error getSegments:", err);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch segments",
    });
  }
}

/**
 * GET /api/segments/:name/customers
 */
export async function handleGetSegmentCustomers(req, res) {
  try {
    // ✅ ambil param 'name' dari route /segments/:name/customers
    const { name } = req.params;

    if (!name) {
      return res.status(400).json({
        status: "error",
        message: "Segment name is required",
      });
    }

    const segmentName = decodeURIComponent(name);

    // kirim NAMA segmen ke service
    const customers = await getSegmentCustomers(segmentName);

    return res.json({
      status: "success",
      data: customers,
    });
  } catch (err) {
    console.error("Error handleGetSegmentCustomers:", err);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch segment customers",
    });
  }
}

export default {
  handleGetSegments,
  handleGetSegmentCustomers,
};