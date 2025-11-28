// src/services/segmentationService.test.js
/**
 * Mock test data for development when database is unreachable
 */

import { Segment, Customer } from "../models/index.js";

// Mock segments data
export const mockSegments = [
  {
    segment_id: "champions",
    segment_name: "Champions",
    description: "Loyal customers with high value",
    customer_count: 245,
    avg_recency: 15,
    avg_frequency: 8,
    avg_monetary: 1250000,
  },
  {
    segment_id: "loyal",
    segment_name: "Loyal",
    description: "Good customers with consistent purchases",
    customer_count: 382,
    avg_recency: 32,
    avg_frequency: 6,
    avg_monetary: 680000,
  },
];

// Mock customers for "Champions" segment
export const mockChampionsCustomers = [
  {
    customer_id: "CUST001",
    segment_name: "Champions",
    name: "Budi Santoso",
    email: "budi@email.com",
    city: "Jakarta",
    age: 35,
    recency: 5,
    frequency: 12,
    monetary: 2500000,
    last_purchase_date: "2025-11-26",
  },
];

export function getMockSegmentsSummary() {
  return mockSegments.map((row) => {
    const segment = new Segment(row);
    return segment.toJSON();
  });
}

export function getMockSegmentCustomers(segmentName) {
  if (segmentName !== "Champions") return [];
  return mockChampionsCustomers.map((row) => {
    const customer = new Customer(row);
    return customer.toJSON();
  });
}
