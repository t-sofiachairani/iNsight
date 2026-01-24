// src/services/emailService.js
/**
 * Email Service - Email CMS Operations (Postgres via pg)
 * Works with schema:
 * - email_templates(template_id SERIAL, template_name, segment_id, subject, body, created_at, updated_at)
 * - email_campaigns(campaign_id SERIAL, campaign_name, template_id INT, segment_id, status, scheduled_at, sent_at, totals..., created_at, updated_at)
 */

import { query } from "../config/db.js";
import EmailTemplate from "../models/EmailTemplate.js";
import EmailCampaign from "../models/EmailCampaign.js";

/**
 * Get all email templates
 */
export async function getAllTemplates(filters = {}) {
  const where = [];
  const params = [];
  let i = 1;

  // Template status is supported via migration 002_email_patch.sql
  if (filters.segment_id) {
    where.push(`segment_id = $${i++}`);
    params.push(filters.segment_id);
  }

  const sql = `
    SELECT *
    FROM email_templates
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY created_at DESC;
  `;

  const res = await query(sql, params);
  return res.rows.map((t) => new EmailTemplate(t).toJSON());
}

/**
 * Get template by ID (SERIAL int)
 */
export async function getTemplateById(templateId) {
  const res = await query(
    `SELECT * FROM email_templates WHERE template_id = $1 LIMIT 1;`,
    [Number(templateId)]
  );

  if (res.rowCount === 0) throw new Error(`Template not found: ${templateId}`);
  return new EmailTemplate(res.rows[0]).toJSON();
}

/**
 * Create new email template
 */
export async function createTemplate(templateData) {
  const template = new EmailTemplate(templateData);
  const validation = template.validate?.();
  if (validation && !validation.isValid) {
    throw new Error(`Validation failed: ${validation.errors.join(", ")}`);
  }

  const res = await query(
    `
    INSERT INTO email_templates (template_name, segment_id, subject, body, status, created_at, updated_at)
    VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
    RETURNING *;
    `,
    [
      template.template_name,
      template.segment_id ?? null,
      template.subject,
      template.body,
      template.status ?? "draft",
    ]
  );

  return new EmailTemplate(res.rows[0]).toJSON();
}

/**
 * Update email template
 */
export async function updateTemplate(templateId, updates = {}) {
  // only allow columns that exist in schema
  const allowed = ["template_name", "segment_id", "subject", "body", "status"];
  const sets = [];
  const params = [];
  let i = 1;

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      sets.push(`${key} = $${i++}`);
      params.push(updates[key]);
    }
  }

  if (sets.length === 0) {
    // no updates
    return await getTemplateById(templateId);
  }

  sets.push(`updated_at = NOW()`);

  params.push(Number(templateId));

  const res = await query(
    `
    UPDATE email_templates
    SET ${sets.join(", ")}
    WHERE template_id = $${i}
    RETURNING *;
    `,
    params
  );

  if (res.rowCount === 0) throw new Error(`Template not found: ${templateId}`);
  return new EmailTemplate(res.rows[0]).toJSON();
}

/**
 * Delete email template
 */
export async function deleteTemplate(templateId) {
  const res = await query(
    `DELETE FROM email_templates WHERE template_id = $1 RETURNING template_id;`,
    [Number(templateId)]
  );

  if (res.rowCount === 0) throw new Error(`Template not found: ${templateId}`);
  return { success: true, message: "Template deleted successfully" };
}

/**
 * Get all campaigns
 */
export async function getAllCampaigns(filters = {}) {
  const where = [];
  const params = [];
  let i = 1;

  if (filters.status) {
    where.push(`status = $${i++}`);
    params.push(filters.status);
  }

  if (filters.segment_id) {
    where.push(`segment_id = $${i++}`);
    params.push(filters.segment_id);
  }

  const sql = `
    SELECT *
    FROM email_campaigns
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY created_at DESC;
  `;

  const res = await query(sql, params);
  return res.rows.map((c) => new EmailCampaign(c).toJSON());
}

/**
 * Get campaign by ID (SERIAL int)
 */
export async function getCampaignById(campaignId) {
  const res = await query(
    `SELECT * FROM email_campaigns WHERE campaign_id = $1 LIMIT 1;`,
    [Number(campaignId)]
  );

  if (res.rowCount === 0) throw new Error(`Campaign not found: ${campaignId}`);
  return new EmailCampaign(res.rows[0]).toJSON();
}

/**
 * Create new campaign
 */
export async function createCampaign(campaignData) {
  const campaign = new EmailCampaign(campaignData);
  const validation = campaign.validate?.();
  if (validation && !validation.isValid) {
    throw new Error(`Validation failed: ${validation.errors.join(", ")}`);
  }

  const res = await query(
    `
    INSERT INTO email_campaigns (campaign_name, template_id, segment_id, status, scheduled_at, created_at, updated_at)
    VALUES ($1, $2, $3, COALESCE($4, 'draft'), $5, NOW(), NOW())
    RETURNING *;
    `,
    [
      campaign.campaign_name,
      campaign.template_id ? Number(campaign.template_id) : null,
      campaign.segment_id ?? null,
      campaign.status ?? "draft",
      campaign.scheduled_at ?? null,
    ]
  );

  return new EmailCampaign(res.rows[0]).toJSON();
}

/**
 * Update campaign
 */
export async function updateCampaign(campaignId, updates = {}) {
  const allowed = [
    "campaign_name",
    "template_id",
    "segment_id",
    "status",
    "scheduled_at",
    "sent_at",
    "total_recipients",
    "total_sent",
    "total_opened",
    "total_clicked",
  ];

  const sets = [];
  const params = [];
  let i = 1;

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      sets.push(`${key} = $${i++}`);
      // cast numeric ids
      if (key === "template_id") params.push(updates[key] ? Number(updates[key]) : null);
      else params.push(updates[key]);
    }
  }

  if (sets.length === 0) return await getCampaignById(campaignId);

  sets.push(`updated_at = NOW()`);
  params.push(Number(campaignId));

  const res = await query(
    `
    UPDATE email_campaigns
    SET ${sets.join(", ")}
    WHERE campaign_id = $${i}
    RETURNING *;
    `,
    params
  );

  if (res.rowCount === 0) throw new Error(`Campaign not found: ${campaignId}`);
  return new EmailCampaign(res.rows[0]).toJSON();
}

/**
 * Get campaign statistics
 * NOTE: schema kamu belum punya email_logs table.
 * Jadi stats pakai kolom aggregate yang sudah ada di email_campaigns.
 */
export async function getCampaignStats(campaignId) {
  const campaign = await getCampaignById(campaignId);

  return {
    ...campaign,
    details: {
      delivered: campaign.total_sent ?? 0,
      opened: campaign.total_opened ?? 0,
      clicked: campaign.total_clicked ?? 0,
      recipients: campaign.total_recipients ?? 0,
    },
  };
}

export default {
  getAllTemplates,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  getAllCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  getCampaignStats,
};
