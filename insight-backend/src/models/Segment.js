// src/models/Segment.js

/**
 * Segment Model
 * Represents RFM segmentation data
 */
export class Segment {
  constructor(data) {
    this.segmentId = data.segment_id || data.segmentId;
    this.segmentName = data.segment_name || data.segmentName;
    this.description = data.description || "";
    this.customerCount = Number(data.customer_count || data.customerCount || 0);
    this.avgRecency = data.avg_recency ? Number(data.avg_recency) : null;
    this.avgFrequency = data.avg_frequency ? Number(data.avg_frequency) : null;
    this.avgMonetary = data.avg_monetary ? Number(data.avg_monetary) : null;
    this.createdAt = data.created_at || data.createdAt;
    this.updatedAt = data.updated_at || data.updatedAt;
  }

  /**
   * Convert to JSON response format
   */
  toJSON() {
    return {
      id: this.segmentId || this.segmentName,
      name: this.segmentName,
      description: this.description,
      customerCount: this.customerCount,
      avgRecency: this.avgRecency,
      avgFrequency: this.avgFrequency,
      avgMonetary: this.avgMonetary,
    };
  }

  /**
   * Convert to detailed format
   */
  toDetailJSON() {
    return {
      segmentId: this.segmentId,
      segmentName: this.segmentName,
      description: this.description,
      customerCount: this.customerCount,
      metrics: {
        avgRecency: this.avgRecency,
        avgFrequency: this.avgFrequency,
        avgMonetary: this.avgMonetary,
      },
      timestamps: {
        createdAt: this.createdAt,
        updatedAt: this.updatedAt,
      },
    };
  }

  /**
   * Validate segment data
   */
  static validate(data) {
    const errors = [];

    if (!data.segment_name && !data.segmentName) {
      errors.push("Segment name is required");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

export default Segment;
