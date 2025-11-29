// src/services/segmentationService.js
/**
 * Segmentation Service - Supabase REST API
 * All database operations use Supabase
 */

import { supabaseRequest } from '../config/db.js';
import Segment from '../models/Segment.js';
import Customer from '../models/Customer.js';

/**
 * Get all segments with summary statistics
 */
export async function getSegmentsSummary() {
  try {
    // Fetch RFM features grouped by segment
    const rfmData = await supabaseRequest('rfm_features', {
      select: 'segment_name,recency,frequency,monetary',
    });

    if (!rfmData || rfmData.length === 0) {
      throw new Error('No RFM data found');
    }

    // Group and calculate statistics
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

    // Fetch segment definitions
    const segments = await supabaseRequest('segments', {
      select: 'segment_id,segment_name,description',
    });

    // Combine data with models
    const result = Object.keys(segmentMap).map((segmentName) => {
      const data = segmentMap[segmentName];
      const segmentInfo = segments.find((s) => s.segment_name === segmentName) || {};
      const count = data.customers.length;

      const segment = new Segment({
        segment_id: segmentInfo.segment_id || segmentName.toLowerCase().replace(/\s+/g, ''),
        segment_name: segmentName,
        description: segmentInfo.description || '',
        customer_count: count,
        avg_recency: count > 0 ? Math.round(data.total_recency / count) : null,
        avg_frequency: count > 0 ? Math.round(data.total_frequency / count) : null,
        avg_monetary: count > 0 ? Math.round(data.total_monetary / count) : null,
      });

      return segment.toJSON();
    });

    return result;
  } catch (error) {
    console.error('❌ Error in getSegmentsSummary:', error.message);
    throw error;
  }
}

/**
 * Get all customers in a specific segment
 */
export async function getSegmentCustomers(segmentName) {
  try {
    // Fetch RFM features for segment
    const rfmData = await supabaseRequest('rfm_features', {
      select: 'customer_id,recency,frequency,monetary,segment_name,last_purchase,last_purchase_date',
      order: 'monetary.desc',
    });

    if (!rfmData || rfmData.length === 0) {
      throw new Error(`No customers found for segment: ${segmentName}`);
    }

    // Filter by segment name
    const customers = rfmData
      .filter((row) => row.segment_name === segmentName)
      .map((row) => {
        const customer = new Customer({
          customer_id: row.customer_id,
          recency: row.recency,
          frequency: row.frequency,
          monetary: row.monetary,
          segment_name: row.segment_name,
          last_purchase: row.last_purchase,
          last_purchase_date: row.last_purchase_date,
        });
        return customer.toJSON();
      });

    return customers;
  } catch (error) {
    console.error(`❌ Error in getSegmentCustomers (${segmentName}):`, error.message);
    throw error;
  }
}

export default {
  getSegmentsSummary,
  getSegmentCustomers,
};
