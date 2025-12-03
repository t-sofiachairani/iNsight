/**
 * Segmentation Service - Supabase REST API
 * Semua operasi database via Supabase REST
 */

import { supabaseRequest } from "../config/db.js";
import Segment from "../models/Segment.js";
import Customer from "../models/Customer.js";

/**
 * Helper: ambil SEMUA baris rfm_features dengan pagination
 * dipakai untuk summary segment.
 */
async function fetchAllRfmRows(selectFields) {
  const pageSize = 1000;
  let offset = 0;
  let allRows = [];

  while (true) {
    const page = await supabaseRequest("rfm_features", {
      select: selectFields,
      limit: pageSize,
      offset,
    });

    if (!page || page.length === 0) break;

    allRows = allRows.concat(page);

    if (page.length < pageSize) break; // page terakhir
    offset += pageSize;
  }

  return allRows;
}

/**
 * Helper: ambil profil customer (name/email/etc) dari tabel customers untuk customer_id.
 */
async function fetchCustomerProfilesByIds(customerIds) {
  if (!customerIds || customerIds.length === 0) return {};

  const uniqueIds = [...new Set(customerIds)];
  const chunkSize = 200;
  const profileMap = {};

  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const chunk = uniqueIds.slice(i, i + chunkSize);

    const rows = await supabaseRequest("customers", {
      select: "customer_id,name,email,address,phone_number,age,city",
      // Supabase PostgREST: ?customer_id=in.(1,2,3)
      customer_id: `in.(${chunk.join(",")})`,
    });

    if (rows && Array.isArray(rows)) {
      rows.forEach((row) => {
        profileMap[row.customer_id] = row;
      });
    }
  }

  return profileMap;
}

/**
 * Get all segments with summary statistics
 */
export async function getSegmentsSummary() {
  try {
    const rfmData = await fetchAllRfmRows(
      "segment_name,recency,frequency,monetary"
    );

    if (!rfmData || rfmData.length === 0) {
      throw new Error("No RFM data found");
    }

    const segmentMap = {};

    rfmData.forEach((row) => {
      const segment = row.segment_name;
      if (!segment) return;

      if (!segmentMap[segment]) {
        segmentMap[segment] = {
          segment_name: segment,
          count: 0,
          total_recency: 0,
          total_frequency: 0,
          total_monetary: 0,
        };
      }

      segmentMap[segment].count += 1;
      segmentMap[segment].total_recency += row.recency || 0;
      segmentMap[segment].total_frequency += row.frequency || 0;
      segmentMap[segment].total_monetary += Number(row.monetary || 0);
    });

    const segmentsMeta = await supabaseRequest("segments", {
      select: "segment_id,segment_name,description",
    });

    const result = Object.keys(segmentMap).map((segmentName) => {
      const data = segmentMap[segmentName];
      const count = data.count;

      const meta =
        segmentsMeta?.find((s) => s.segment_name === segmentName) || {};

      const segment = new Segment({
        segment_id:
          meta.segment_id ||
          segmentName.toLowerCase().replace(/\s+/g, "-"),
        segment_name: segmentName,
        description: meta.description || "",
        customer_count: count,
        avg_recency:
          count > 0 ? Math.round(data.total_recency / count) : null,
        avg_frequency:
          count > 0 ? Math.round(data.total_frequency / count) : null,
        avg_monetary:
          count > 0 ? Math.round(data.total_monetary / count) : null,
      });

      return segment.toJSON();
    });

    return result;
  } catch (error) {
    console.error("Error in getSegmentsSummary:", error.message);
    throw error;
  }
}

async function fetchAllRfmRowsBySegment(segmentName, selectFields) {
  const pageSize = 1000;   // batas per-request Supabase
  let offset = 0;
  let allRows = [];

  while (true) {
    const page = await supabaseRequest("rfm_features", {
      select: selectFields,
      segment_name: `eq.${segmentName}`, // filter segmen
      order: "monetary.desc",
      limit: pageSize,
      offset,
    });

    if (!page || page.length === 0) break;

    allRows = allRows.concat(page);

    if (page.length < pageSize) break;  // sudah halaman terakhir
    offset += pageSize;
  }

  return allRows;
}

/**
 * Get customers in a specific segment (DETAIL)
 * segmentName = "Rising Stars", "Premium Loyalist", dll.
 */
export async function getSegmentCustomers(segmentName) {
  try {
    if (!segmentName) {
      throw new Error("segmentName is required");
    }

    const rfmRows = await fetchAllRfmRowsBySegment(
      segmentName,
      "customer_id,recency,frequency,monetary,segment_name,last_purchase_date"
    );

    if (!rfmRows || rfmRows.length === 0) {
      console.warn(
        `⚠️ No customers found in rfm_features for segment_name='${segmentName}'`
      );
      return [];
    }

    // Ambil profil customer dari tabel customers
    const ids = rfmRows.map((row) => row.customer_id);
    const profilesMap = await fetchCustomerProfilesByIds(ids);

    // Merge ke model Customer
    const customers = rfmRows.map((row) => {
      const profile = profilesMap[row.customer_id] || {};

      const customer = new Customer({
        // RFM
        customer_id: row.customer_id,
        recency: row.recency,
        frequency: row.frequency,
        monetary: row.monetary,
        segment_name: row.segment_name,
        last_purchase_date: row.last_purchase_date,

        // Profil
        name: profile.name,
        email: profile.email,
        city: profile.city,
        age: profile.age,
        phone_number: profile.phone_number,
      });

      return customer.toJSON();
    });

    return customers;
  } catch (error) {
    console.error(
      `Error in getSegmentCustomers (${segmentName}):`,
      error.message
    );
    throw error;
  }
}


export default {
  getSegmentsSummary,
  getSegmentCustomers,
};