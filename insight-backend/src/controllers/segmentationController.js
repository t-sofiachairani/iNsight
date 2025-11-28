import {
  getSegmentsSummary,
  getSegmentDetail,
  getSegmentCustomers,
} from "../services/segmentationService.supabase.js";
import {
  getMockSegmentsSummary,
  getMockSegmentCustomers,
} from "../services/segmentationService.test.js";

/**
 * GET /api/segments
 * Mengembalikan list semua segmen untuk tampilan card di halaman Segmentation.
 */
export async function handleGetSegments(req, res) {
  try {
    const segments = await getSegmentsSummary();

    return res.json({
      status: "success",
      data: segments,
    });
  } catch (err) {
    console.error("❌ Error getSegments:", err.message);
    console.log("ℹ️ Using mock data for development");
    
    // Fallback to mock data in development
    const mockSegments = getMockSegmentsSummary();
    return res.status(200).json({
      status: "success",
      data: mockSegments,
      _meta: {
        source: "mock",
        message: "Database connection failed, using mock data",
      },
    });
  }
}

/**
 * GET /api/segments/:idOrName/customers?page=&pageSize=
 * Param boleh berupa segment_id (slug) ATAU segment_name (nama human).
 */
/**
 * GET /api/segments/:idOrName/customers
 * kirim SEMUA customer dalam segmen tsb.
 * Pagination (10 row per page).
 */
export async function handleGetSegmentCustomers(req, res) {
  try {
    const idOrName = req.params.name; // dari route /segments/:name/customers

    // cari segment di tabel segments (bisa by id ATAU nama)
    const segment = await getSegmentDetail(idOrName);
    if (!segment) {
      return res.status(404).json({
        status: "not_found",
        message: `Segment '${idOrName}' tidak ditemukan`,
      });
    }

    // ambil semua customers untuk segment_name tsb
    const customers = await getSegmentCustomers(segment.segment_name);

    return res.json({
      status: "success",
      segment: {
        id: segment.segment_id,
        name: segment.segment_name,
        description: segment.description,
      },
      // info total
      meta: {
        totalCustomers: customers.length,
      },
      data: customers,
    });
  } catch (err) {
    console.error("❌ Error getSegmentCustomers:", err.message);
    console.log("ℹ️ Using mock data for development");

    const segmentName = req.params.name;
    const mockCustomers = getMockSegmentCustomers(segmentName);

    if (mockCustomers.length === 0 && segmentName !== "Champions") {
      return res.status(404).json({
        status: "not_found",
        message: `Segment '${segmentName}' tidak ditemukan (only Champions has mock data)`,
      });
    }

    return res.json({
      status: "success",
      segment: {
        name: segmentName,
        description: `Mock data for ${segmentName}`,
      },
      meta: {
        totalCustomers: mockCustomers.length,
        source: "mock",
        message: "Database connection failed, using mock data",
      },
      data: mockCustomers,
    });
  }
}
