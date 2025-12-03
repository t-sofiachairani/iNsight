// src/models/EmailCampaign.js
/**
 * EmailCampaign Model
 * Represents email campaign structure
 */

class EmailCampaign {
  constructor(data) {
    this.campaign_id = data.campaign_id;
    this.campaign_name = data.campaign_name;
    this.template_id = data.template_id;
    this.segment_id = data.segment_id || null;
    this.status = data.status || 'draft';
    this.scheduled_at = data.scheduled_at || null;
    this.sent_at = data.sent_at || null;
    this.total_recipients = data.total_recipients || 0;
    this.total_sent = data.total_sent || 0;
    this.total_opened = data.total_opened || 0;
    this.total_clicked = data.total_clicked || 0;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  /**
   * Convert to JSON with camelCase
   */
  toJSON() {
    return {
      campaignId: this.campaign_id,
      campaignName: this.campaign_name,
      templateId: this.template_id,
      segmentId: this.segment_id,
      status: this.status,
      scheduledAt: this.scheduled_at,
      sentAt: this.sent_at,
      totalRecipients: this.total_recipients,
      totalSent: this.total_sent,
      totalOpened: this.total_opened,
      totalClicked: this.total_clicked,
      openRate: this.calculateOpenRate(),
      clickRate: this.calculateClickRate(),
      createdAt: this.created_at,
      updatedAt: this.updated_at,
    };
  }

  /**
   * Calculate open rate percentage
   */
  calculateOpenRate() {
    if (this.total_sent === 0) return 0;
    return Math.round((this.total_opened / this.total_sent) * 100 * 100) / 100;
  }

  /**
   * Calculate click rate percentage
   */
  calculateClickRate() {
    if (this.total_sent === 0) return 0;
    return Math.round((this.total_clicked / this.total_sent) * 100 * 100) / 100;
  }

  /**
   * Validate campaign data
   */
  validate() {
    const errors = [];

    if (!this.campaign_name || this.campaign_name.trim() === '') {
      errors.push('Campaign name is required');
    }

    if (!this.template_id) {
      errors.push('Template ID is required');
    }

    if (this.status && !['draft', 'scheduled', 'sending', 'sent', 'cancelled'].includes(this.status)) {
      errors.push('Invalid status');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

export default EmailCampaign;
