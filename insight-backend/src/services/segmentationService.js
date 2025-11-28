// src/services/segmentationService.js
import pool from "../config/db.js";

/**
 * Ambil ringkasan semua segmen untuk card di halaman Segmentation.
 */
export async function getSegmentsSummary() {
  const query = `
    SELECT
      rf.segment_name,
      COALESCE(s.segment_id, NULL) AS segment_id,
      COALESCE(s.description, '') AS description,
      COUNT(*)                      AS customer_count,
      ROUND(AVG(rf.recency))        AS avg_recency,
      ROUND(AVG(rf.frequency))      AS avg_frequency,
      ROUND(AVG(rf.monetary))       AS avg_monetary
    FROM rfm_features rf
    LEFT JOIN segments s
      ON s.segment_name = rf.segment_name
    GROUP BY rf.segment_name, s.segment_id, s.description
    ORDER BY customer_count DESC;
  `;

  const { rows } = await pool.query(query);

  return rows.map((row) => ({
    id: row.segment_id || row.segment_name, // kalau belum ada segment_id, pakai nama
    name: row.segment_name,
    description: row.description,
    customerCount: Number(row.customer_count),
    avgRecency: row.avg_recency !== null ? Number(row.avg_recency) : null,
    avgFrequency: row.avg_frequency !== null ? Number(row.avg_frequency) : null,
    avgMonetary: row.avg_monetary !== null ? Number(row.avg_monetary) : null,
  }));
}

/**
 * Ambil detail segmen dari tabel segments.
 * Param boleh segment_id (slug) ATAU segment_name.
 */
export async function getSegmentDetail(idOrName) {
  const query = `
    SELECT
      s.segment_id,
      s.segment_name,
      s.description
    FROM segments s
    WHERE s.segment_id = $1
       OR s.segment_name = $1
    LIMIT 1;
  `;

  const { rows } = await pool.query(query, [idOrName]);
  return rows[0] || null;
}

/**
 * Daftar customer untuk segmen tertentu.
 * Di sini param adalah segment_name yang sudah pasti benar.
 */
export async function getSegmentCustomers(segmentName) {
  const query = `
    SELECT
      c.customer_id,
      c.name,
      c.email,
      c.city,
      c.age,
      rf.recency,
      rf.frequency,
      rf.monetary,
      rf.last_purchase_date
    FROM rfm_features rf
    JOIN customers c
      ON c.customer_id = rf.customer_id
    WHERE rf.segment_name = $1
    ORDER BY rf.monetary DESC;
  `;

  const { rows } = await pool.query(query, [segmentName]);
  return rows;
}
