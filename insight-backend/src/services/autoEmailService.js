// src/services/autoEmailService.js
import { query } from "../config/db.js";

async function getAtRiskCustomersBySegment(segmentName, threshold = 50) {
  const pageSize = 2000;
  let offset = 0;
  let all = [];

  while (true) {
    const res = await query(
      `
      SELECT customer_id, name, email, segment_name, risk_score
      FROM customer_risk_scores
      WHERE risk_score >= $1 AND segment_name = $2
      ORDER BY risk_score DESC
      LIMIT $3 OFFSET $4;
      `,
      [threshold, segmentName, pageSize, offset]
    );

    if (res.rows.length === 0) break;
    all = all.concat(res.rows);
    if (res.rows.length < pageSize) break;
    offset += pageSize;
  }

  return all;
}

async function getTemplateForSegment(segmentName) {
  // prioritas: template segmen + active
  let res = await query(
    `
    SELECT *
    FROM email_templates
    WHERE segment_id = $1 AND status = 'active'
    ORDER BY updated_at DESC NULLS LAST, created_at DESC
    LIMIT 1;
    `,
    [segmentName]
  );
  if (res.rows[0]) return res.rows[0];

  // fallback: template active terbaru
  res = await query(
    `
    SELECT *
    FROM email_templates
    WHERE status = 'active'
    ORDER BY updated_at DESC NULLS LAST, created_at DESC
    LIMIT 1;
    `
  );
  return res.rows[0] || null;
}

export async function sendAutoEmailIntervention(threshold = 50) {
  const targetSegments = ["Sleeping Regulars", "Price-Sensitive One-Timers"];
  const results = [];

  for (const segment of targetSegments) {
    try {
      const template = await getTemplateForSegment(segment);
      if (!template) {
        results.push({
          segment,
          status: "failed",
          error: "No active template available",
          customersSent: 0,
        });
        continue;
      }

      const customers = await getAtRiskCustomersBySegment(segment, threshold);
      if (customers.length === 0) {
        results.push({
          segment,
          status: "skipped",
          message: "No at-risk customers found",
          customersSent: 0,
          template: template.template_name,
        });
        continue;
      }

      // Insert campaign (SERIAL)
      const campRes = await query(
        `
        INSERT INTO email_campaigns
          (campaign_name, template_id, segment_id, status, sent_at,
           total_recipients, total_sent, total_opened, total_clicked,
           created_at, updated_at)
        VALUES
          ($1, $2, $3, 'sent', NOW(),
           $4, $4, 0, 0,
           NOW(), NOW())
        RETURNING campaign_id;
        `,
        [
          `Auto Intervention - ${segment} - ${new Date().toISOString().slice(0, 10)}`,
          template.template_id,
          segment,
          customers.length,
        ]
      );

      results.push({
        segment,
        status: "success",
        customersSent: customers.length,
        campaignId: campRes.rows[0]?.campaign_id,
        template: template.template_name,
      });
    } catch (e) {
      results.push({
        segment,
        status: "failed",
        error: e.message,
        customersSent: 0,
      });
    }
  }

  return results;
}

export default { sendAutoEmailIntervention };
