// src/services/segmentationService.supabase.js
/**
 * Segmentation Service using Supabase REST API
 */

import { supabaseRequest } from "../config/supabase.js";
import { Segment, Customer } from "../models/index.js";

/**
 * Get segments summary from Supabase
 */
export async function getSegmentsSummary() {
  try {
    // Get all RFM features grouped by segment
    const rfmData = await supabaseRequest("rfm_features", {
      select: "segment_name,recency,frequency,monetary",
    });

    // Group by segment and calculate averages
    const segmentMap = {};

    rfmData.forEach((row) => {
      const segment = row.segment_name;
      if (!segmentMap[segment]) {
        segmentMap[segment] = {
          segment_name: segment,
          customers: [],
          total_recency: 0,
          total_frequency: 0,
          total_monetary: 0,
        };
      }

      segmentMap[segment].customers.push(row);
      segmentMap[segment].total_recency += row.recency || 0;
      segmentMap[segment].total_frequency += row.frequency || 0;
      segmentMap[segment].total_monetary += parseFloat(row.monetary || 0);
    });

    // Get segment definitions
    const segments = await supabaseRequest("segments", {
      select: "segment_id,segment_name,description",
    });

    // Combine data
    const result = Object.keys(segmentMap).map((segmentName) => {
      const data = segmentMap[segmentName];
      const segmentInfo = segments.find((s) => s.segment_name === segmentName) || {};
      const count = data.customers.length;

      return {
        segment_id: segmentInfo.segment_id || segmentName.toLowerCase().replace(/\s+/g, ""),
        segment_name: segmentName,
        description: segmentInfo.description || "",
        customer_count: count,
        avg_recency: count > 0 ? Math.round(data.total_recency / count) : null,
        avg_frequency: count > 0 ? Math.round(data.total_frequency / count) : null,
        avg_monetary: count > 0 ? Math.round(data.total_monetary / count) : null,
      };
    });

    return result.map((row) => {
      const segment = new Segment(row);
      return segment.toJSON();
    });
  } catch (error) {
    console.error("Error fetching segments from Supabase:", error.message);
    throw error;
  }
}

/**
 * Get segment detail by ID or name
 */
export async function getSegmentDetail(idOrName) {
  try {
    const segments = await supabaseRequest("segments", {
      filter: `or=(segment_id.eq.${idOrName},segment_name.eq.${idOrName})`,
      select: "segment_id,segment_name,description",
    });

    return segments[0] || null;
  } catch (error) {
    console.error("Error fetching segment detail:", error.message);
    throw error;
  }
}

/**
 * Get customers for a specific segment
 */
export async function getSegmentCustomers(segmentName) {
  try {
    // Get RFM features for segment
    const rfmData = await supabaseRequest("rfm_features", {
      filter: `segment_name=eq.${encodeURIComponent(segmentName)}`,
      select: "customer_id,recency,frequency,monetary,segment_name,rfm_score,last_purchase_date",
    });

    // Get customer details
    const customerIds = rfmData.map((r) => r.customer_id).join(",");
    if (!customerIds) return [];

    const customers = await supabaseRequest("customers", {
      filter: `customer_id=in.(${customerIds})`,
      select: "customer_id,name,email,city,age",
    });

    // Merge customer data with RFM
    const result = rfmData.map((rfm) => {
      const customer = customers.find((c) => c.customer_id === rfm.customer_id) || {};
      return {
        customer_id: rfm.customer_id,
        name: customer.name,
        email: customer.email,
        city: customer.city,
        age: customer.age,
        recency: rfm.recency,
        frequency: rfm.frequency,
        monetary: rfm.monetary,
        segment_name: rfm.segment_name,
        rfm_score: rfm.rfm_score,
        last_purchase_date: rfm.last_purchase_date,
      };
    });

    return result.map((row) => {
      const customer = new Customer(row);
      return customer.toJSON();
    });
  } catch (error) {
    console.error("Error fetching segment customers:", error.message);
    throw error;
  }
}
