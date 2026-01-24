// src/services/earlyWarningService.js
import { query } from "../config/db.js";

export async function getHighRiskCustomers(params = {}) {
  const page = parseInt(params.page) || 1;
  const limit = parseInt(params.limit) || 20;
  const threshold = parseInt(params.threshold) || 50;
  const offset = (page - 1) * limit;

  const where = [`risk_score >= $1`];
  const values = [threshold];
  let i = 2;

  if (params.segment_name) {
    where.push(`segment_name = $${i++}`);
    values.push(params.segment_name);
  }

  const countRes = await query(
    `SELECT COUNT(*)::int AS total FROM customer_risk_scores WHERE ${where.join(" AND ")};`,
    values
  );

  const dataRes = await query(
    `
    SELECT *
    FROM customer_risk_scores
    WHERE ${where.join(" AND ")}
    ORDER BY risk_score DESC
    LIMIT $${i} OFFSET $${i + 1};
    `,
    [...values, limit, offset]
  );

  const total = countRes.rows[0]?.total || 0;

  return {
    data: dataRes.rows,
    total,
    page,
    limit,
    total_pages: Math.ceil(total / limit),
  };
}

export async function sendManualIntervention(customerId, customerEmail) {
  // 1) customer
  const custRes = await query(
    `SELECT * FROM customer_risk_scores WHERE customer_id = $1 LIMIT 1;`,
    [customerId]
  );
  if (custRes.rowCount === 0) throw new Error(`Customer not found: ${customerId}`);

  const customer = custRes.rows[0];
  const segmentName = customer.segment_name;

  const segRes = await query(
    `
    SELECT segment_id
    FROM segments
    WHERE segment_name = $1
    LIMIT 1;
    `,
    [segmentName]
  );

  const segmentId = segRes.rows[0]?.segment_id || null;
  const segmentKeys = [segmentId, segmentName].filter(Boolean);
  if (segmentKeys.length === 0) {
    throw new Error(`Segment not found for customer: ${customerId}`);
  }

  // 2) template active for segment
  const tplRes = await query(
    `
    SELECT *
    FROM email_templates
    WHERE segment_id = ANY($1) AND status = 'active'
    ORDER BY updated_at DESC NULLS LAST, created_at DESC
    LIMIT 1;
    `,
    [segmentKeys]
  );
  if (tplRes.rowCount === 0) throw new Error(`No active template for segment: ${segmentName}`);

  const template = tplRes.rows[0];

  // 3) log (optional)
  await query(
    `
    INSERT INTO email_logs (campaign_ref, customer_id, status, sent_at, created_at)
    VALUES ($1, $2, 'sent', NOW(), NOW());
    `,
    [`manual_${Date.now()}`, customerId]
  );

  return {
    success: true,
    customer_name: customer.customer_name,
    template_name: template.template_name,
    segment: segmentName,
    email: customerEmail,
  };
}

export default { getHighRiskCustomers, sendManualIntervention };
