// src/models/EmailTemplate.js
/**
 * EmailTemplate Model
 * Represents email template structure for CMS
 */

class EmailTemplate {
  constructor(data) {
    this.template_id = data.template_id;
    this.template_name = data.template_name;
    this.subject = data.subject;
    this.body = data.body;
    this.segment_id = data.segment_id || null;
    this.status = data.status || 'draft';
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
    this.created_by = data.created_by || null;
    this.tags = data.tags || [];
  }

  /**
   * Convert to JSON with camelCase
   */
  toJSON() {
    return {
      templateId: this.template_id,
      templateName: this.template_name,
      subject: this.subject,
      body: this.body,
      segmentId: this.segment_id,
      status: this.status,
      createdAt: this.created_at,
      updatedAt: this.updated_at,
      createdBy: this.created_by,
      tags: this.tags,
    };
  }

  /**
   * Validate template data
   */
  validate() {
    const errors = [];

    if (!this.template_name || this.template_name.trim() === '') {
      errors.push('Template name is required');
    }

    if (!this.subject || this.subject.trim() === '') {
      errors.push('Subject is required');
    }

    if (!this.body || this.body.trim() === '') {
      errors.push('Body is required');
    }

    if (this.status && !['draft', 'active', 'archived'].includes(this.status)) {
      errors.push('Invalid status. Must be: draft, active, or archived');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

export default EmailTemplate;
