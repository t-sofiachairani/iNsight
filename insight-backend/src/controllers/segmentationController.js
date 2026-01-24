// src/controllers/segmentationController.js
import {
  getSegmentsSummary,
  getSegmentCustomers,
} from "../services/segmentationService.js";
import Segment from "../models/Segment.js";

/**
 * GET /api/segments
 */
export async function handleGetSegments(req, res) {
  try {
    const segments = await getSegmentsSummary();
    const payload = segments.map((segment) => new Segment(segment).toJSON());

    return res.json({
      status: "success",
      data: payload,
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
    const payload = customers.map((customer) => ({
      customerId: customer.customer_id ?? customer.customerId,
      name: customer.customer_name ?? customer.name,
      email: customer.email,
      phone: customer.phone,
      city: customer.city,
      age: customer.age,
      recency: customer.recency,
      frequency: customer.frequency,
      monetary: customer.monetary,
      segmentName: customer.segment_name ?? customer.segmentName,
      lastPurchaseDate:
        customer.last_purchase_date ??
        customer.lastPurchaseDate ??
        customer.last_purchase,
    }));

    return res.json({
      status: "success",
      data: payload,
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
