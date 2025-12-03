// src/models/Customer.js

/**
 * Customer Model
 * Represents customer RFM + profile data
 */
export class Customer {
  constructor(data) {
    // ID & segment
    this.customerId = data.customer_id || data.customerId;
    this.segmentName = data.segment_name || data.segmentName;

    // RFM
    this.recency = data.recency != null ? Number(data.recency) : 0;
    this.frequency = data.frequency != null ? Number(data.frequency) : 0;
    this.monetary = data.monetary != null ? Number(data.monetary) : 0;
    this.rfmScore = data.rfm_score || data.rfmScore;

    // dates
    this.lastPurchaseDate =
      data.last_purchase_date || data.lastPurchaseDate || null;
    this.createdAt = data.created_at || data.createdAt || null;

    // profile (baru, dari tabel customers)
    this.name = data.name || data.customer_name || null;
    this.email = data.email || null;
    this.city = data.city || null;
    this.age =
      data.age != null && data.age !== ""
        ? Number(data.age)
        : null;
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
      // profile
      name: this.name,
      email: this.email,
      city: this.city,
      age: this.age,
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
