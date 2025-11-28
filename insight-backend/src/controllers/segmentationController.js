import {
  getSegmentsSummary,
  getSegmentDetail,
  getSegmentCustomers,
} from "../services/segmentationService.js";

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
    console.error("Error getSegments:", err);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch segments",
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
    console.error("Error getSegmentCustomers:", err);
    return res.status(500).json({
      status: "error",
      message: "Failed to fetch customers for segment",
    });
  }
}
