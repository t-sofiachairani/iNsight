// src/services/segmentationService.js
import { query } from "../config/db.js";

/**
 * Ambil ringkasan segmen (untuk dashboard Segments)
 * Butuh: segments + rfm_features
 */
export async function getSegmentsSummary() {
  const sql = `
    SELECT
      s.segment_id,
      s.segment_name,
      s.description,
      COUNT(r.customer_id) AS customer_count,
      COALESCE(AVG(r.recency), 0)::int AS avg_recency,
      COALESCE(AVG(r.frequency), 0)::int AS avg_frequency,
      COALESCE(AVG(r.monetary), 0) AS avg_monetary
    FROM segments s
    LEFT JOIN rfm_features r
      ON r.segment_name = s.segment_name
    GROUP BY s.segment_id, s.segment_name, s.description
    ORDER BY customer_count DESC;
  `;

  const result = await query(sql);
  return result.rows;
}

/**
 * Ambil daftar customer untuk 1 segmen
 * Butuh: rfm_features + customers
 */
export async function getSegmentCustomers(segmentName) {
  const sql = `
    SELECT
      c.customer_id,
      c.customer_name,
      c.email,
      c.phone,
      c.city,
      r.recency,
      r.frequency,
      r.monetary,
      r.segment_name
    FROM rfm_features r
    JOIN customers c ON c.customer_id = r.customer_id
    WHERE r.segment_name = $1
    ORDER BY r.monetary DESC
    LIMIT 200;
  `;

  const result = await query(sql, [segmentName]);
  return result.rows;
}

/**
 * ✅ DIPAKAI oleh src/routes/ai.js
 * Mengembalikan summary kaya untuk Persona AI & Strategy AI.
 *
 * segmentId di route kamu bisa berupa:
 * - segment_id (di tabel segments), ATAU
 * - segment_name (mis. "Rising Stars")
 */
export async function getSegmentAISummary(segmentIdOrName) {
  // 1) resolve segment_name
  const segRes = await query(
    `
    SELECT segment_id, segment_name, description
    FROM segments
    WHERE segment_id::text = $1 OR segment_name = $1
    LIMIT 1;
    `,
    [String(segmentIdOrName)]
  );

  if (segRes.rowCount === 0) return null;

  const segment = segRes.rows[0];
  const segmentName = segment.segment_name;

  // 2) RFM summary (avg + count + avgAge)
  const rfmRes = await query(
    `
    SELECT
      COUNT(*)::int AS customer_count,
      COALESCE(AVG(recency), 0)::float AS avg_recency,
      COALESCE(AVG(frequency), 0)::float AS avg_frequency,
      COALESCE(AVG(monetary), 0)::float AS avg_monetary
    FROM rfm_features
    WHERE segment_name = $1;
    `,
    [segmentName]
  );

  const rfm = rfmRes.rows[0] || {
    customer_count: 0,
    avg_recency: 0,
    avg_frequency: 0,
    avg_monetary: 0,
  };

  const ageRes = await query(
    `
    SELECT COALESCE(AVG(age), 0)::float AS avg_age
    FROM customers c
    JOIN rfm_features r ON r.customer_id = c.customer_id
    WHERE r.segment_name = $1
      AND c.age IS NOT NULL;
    `,
    [segmentName]
  );

  const avgAge = ageRes.rows?.[0]?.avg_age ?? 0;

  // 3) Dominant cities (customer city)
  const cityRes = await query(
    `
    SELECT c.city, COUNT(*)::int AS cnt
    FROM customers c
    JOIN rfm_features r ON r.customer_id = c.customer_id
    WHERE r.segment_name = $1
      AND c.city IS NOT NULL
    GROUP BY c.city
    ORDER BY cnt DESC
    LIMIT 5;
    `,
    [segmentName]
  );

  const dominantCities = cityRes.rows.map((x) => x.city);

  // 4) Top brands/colors/storage (dari pembelian)
  // Join transaksi -> detail -> products -> rfm_features (filter segmen)
  const brandRes = await query(
    `
    SELECT p.brand, COUNT(*)::int AS cnt
    FROM transactions t
    JOIN transaction_details td ON td.transaction_id = t.transaction_id
    JOIN products p ON p.product_id = td.product_id
    JOIN rfm_features r ON r.customer_id = t.customer_id
    WHERE r.segment_name = $1
      AND p.brand IS NOT NULL
    GROUP BY p.brand
    ORDER BY cnt DESC
    LIMIT 5;
    `,
    [segmentName]
  );

  const colorRes = await query(
    `
    SELECT p.color, COUNT(*)::int AS cnt
    FROM transactions t
    JOIN transaction_details td ON td.transaction_id = t.transaction_id
    JOIN products p ON p.product_id = td.product_id
    JOIN rfm_features r ON r.customer_id = t.customer_id
    WHERE r.segment_name = $1
      AND p.color IS NOT NULL
    GROUP BY p.color
    ORDER BY cnt DESC
    LIMIT 5;
    `,
    [segmentName]
  );

  const storageRes = await query(
    `
    SELECT p.storage, COUNT(*)::int AS cnt
    FROM transactions t
    JOIN transaction_details td ON td.transaction_id = t.transaction_id
    JOIN products p ON p.product_id = td.product_id
    JOIN rfm_features r ON r.customer_id = t.customer_id
    WHERE r.segment_name = $1
      AND p.storage IS NOT NULL
    GROUP BY p.storage
    ORDER BY cnt DESC
    LIMIT 5;
    `,
    [segmentName]
  );

  const topBrands = brandRes.rows.map((x) => x.brand);
  const topColors = colorRes.rows.map((x) => x.color);
  const topStorage = storageRes.rows.map((x) => x.storage);

  // 5) Top payment methods (kalau kolom ada)
  // Kalau tabel transactions kamu belum punya kolom payment_method, query ini aman dengan try/catch fallback []
  let topPaymentMethods = [];
  try {
    const payRes = await query(
      `
      SELECT t.payment_method, COUNT(*)::int AS cnt
      FROM transactions t
      JOIN rfm_features r ON r.customer_id = t.customer_id
      WHERE r.segment_name = $1
        AND t.payment_method IS NOT NULL
      GROUP BY t.payment_method
      ORDER BY cnt DESC
      LIMIT 5;
      `,
      [segmentName]
    );
    topPaymentMethods = payRes.rows.map((x) => x.payment_method);
  } catch {
    topPaymentMethods = [];
  }

  // 6) Avg purchase interval days (per customer)
  let avgPurchaseIntervalDays = 0;
  try {
    const intervalRes = await query(
      `
      WITH per_cust AS (
        SELECT
          t.customer_id,
          AVG(
            EXTRACT(day FROM (t.transaction_date - LAG(t.transaction_date) OVER (PARTITION BY t.customer_id ORDER BY t.transaction_date)))
          ) AS avg_gap
        FROM transactions t
        JOIN rfm_features r ON r.customer_id = t.customer_id
        WHERE r.segment_name = $1
        GROUP BY t.customer_id
      )
      SELECT COALESCE(AVG(avg_gap), 0)::float AS avg_purchase_interval_days
      FROM per_cust
      WHERE avg_gap IS NOT NULL;
      `,
      [segmentName]
    );
    avgPurchaseIntervalDays =
      intervalRes.rows?.[0]?.avg_purchase_interval_days ?? 0;
  } catch {
    avgPurchaseIntervalDays = 0;
  }

  // 7) Weekday vs Weekend share
  let weekendShare = 0;
  let weekdayShare = 0;
  try {
    const dayRes = await query(
      `
      SELECT
        SUM(CASE WHEN EXTRACT(DOW FROM t.transaction_date) IN (0,6) THEN 1 ELSE 0 END)::int AS weekend_cnt,
        COUNT(*)::int AS total_cnt
      FROM transactions t
      JOIN rfm_features r ON r.customer_id = t.customer_id
      WHERE r.segment_name = $1;
      `,
      [segmentName]
    );

    const weekendCnt = dayRes.rows?.[0]?.weekend_cnt ?? 0;
    const totalCnt = dayRes.rows?.[0]?.total_cnt ?? 0;
    weekendShare = totalCnt > 0 ? weekendCnt / totalCnt : 0;
    weekdayShare = totalCnt > 0 ? 1 - weekendShare : 0;
  } catch {
    weekendShare = 0;
    weekdayShare = 0;
  }

  // 8) Return summary format sesuai prompt builder di ai.js
  return {
    segmentId: segment.segment_id,
    segmentName: segment.segment_name,
    description: segment.description ?? "",
    customerCount: rfm.customer_count,
    avgRecency: Number(rfm.avg_recency),
    avgFrequency: Number(rfm.avg_frequency),
    avgMonetary: Number(rfm.avg_monetary),
    avgAge: Number(avgAge),

    dominantCities,
    topBrands,
    topColors,
    topStorage,
    topPaymentMethods,

    avgPurchaseIntervalDays: Number(avgPurchaseIntervalDays),
    weekdayVsWeekendShare: {
      weekday: Number(weekdayShare.toFixed(4)),
      weekend: Number(weekendShare.toFixed(4)),
    },
  };
}
