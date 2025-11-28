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
  {
    segment_id: "potential",
    segment_name: "Potential",
    description: "Good value but need reactivation",
    customer_count: 156,
    avg_recency: 89,
    avg_frequency: 4,
    avg_monetary: 450000,
  },
  {
    segment_id: "atrisk",
    segment_name: "At Risk",
    description: "Was valuable but declining activity",
    customer_count: 98,
    avg_recency: 180,
    avg_frequency: 2,
    avg_monetary: 320000,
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
  {
    customer_id: "CUST002",
    segment_name: "Champions",
    name: "Siti Nurhaliza",
    email: "siti@email.com",
    city: "Bandung",
    age: 28,
    recency: 8,
    frequency: 10,
    monetary: 1980000,
    last_purchase_date: "2025-11-24",
  },
  {
    customer_id: "CUST003",
    segment_name: "Champions",
    name: "Rudi Hartono",
    email: "rudi@email.com",
    city: "Surabaya",
    age: 42,
    recency: 3,
    frequency: 15,
    monetary: 3200000,
    last_purchase_date: "2025-11-27",
  },
];

/**
 * Get mock segments summary
 */
export function getMockSegmentsSummary() {
  return mockSegments.map((row) => {
    const segment = new Segment(row);
    return segment.toJSON();
  });
}

/**
 * Get mock customers for segment
 */
export function getMockSegmentCustomers(segmentName) {
  if (segmentName !== "Champions") {
    return []; // Only have mock data for Champions
  }

  return mockChampionsCustomers.map((row) => {
    const customer = new Customer(row);
    return customer.toJSON();
  });
}
