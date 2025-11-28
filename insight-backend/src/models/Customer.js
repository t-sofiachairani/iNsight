// src/models/Customer.js

/**
 * Customer Model
 * Represents customer RFM data
 */
export class Customer {
  constructor(data) {
    this.customerId = data.customer_id || data.customerId;
    this.segmentName = data.segment_name || data.segmentName;
    this.recency = data.recency ? Number(data.recency) : 0;
    this.frequency = data.frequency ? Number(data.frequency) : 0;
    this.monetary = data.monetary ? Number(data.monetary) : 0;
    this.rfmScore = data.rfm_score || data.rfmScore;
    this.lastPurchaseDate = data.last_purchase_date || data.lastPurchaseDate;
    this.createdAt = data.created_at || data.createdAt;
  }

  /**
   * Convert to JSON response format
   */
  toJSON() {
    return {
      customerId: this.customerId,
      segmentName: this.segmentName,
      recency: this.recency,
      frequency: this.frequency,
      monetary: this.monetary,
      rfmScore: this.rfmScore,
      lastPurchaseDate: this.lastPurchaseDate,
    };
  }

  /**
   * Get RFM metrics
   */
  getRFMMetrics() {
    return {
      recency: this.recency,
      frequency: this.frequency,
      monetary: this.monetary,
      rfmScore: this.rfmScore,
    };
  }

  /**
   * Validate customer data
   */
  static validate(data) {
    const errors = [];

    if (!data.customer_id && !data.customerId) {
      errors.push("Customer ID is required");
    }

    if (!data.segment_name && !data.segmentName) {
      errors.push("Segment name is required");
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

export default Customer;
