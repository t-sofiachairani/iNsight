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
 * Helper: ambil SEMUA baris rfm_features untuk 1 segment_name dengan pagination
 */
async function fetchAllRfmRowsBySegment(segmentName, selectFields) {
  const pageSize = 1000; // batas per-request Supabase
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

    if (page.length < pageSize) break; // sudah halaman terakhir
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
 * Helper: ambil transaksi dari tabel transactions untuk list customer_id
 */
async function fetchTransactionsByCustomerIds(customerIds) {
  if (!customerIds || customerIds.length === 0) return [];

  const uniqueIds = [...new Set(customerIds)];
  const chunkSize = 200;
  let allTx = [];

  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const chunk = uniqueIds.slice(i, i + chunkSize);

    const rows = await supabaseRequest("transactions", {
      select:
        "transaction_id,customer_id,transaction_date,total_amount,payment_method,shipping_method",
      customer_id: `in.(${chunk.join(",")})`,
    });

    if (rows && Array.isArray(rows)) {
      allTx = allTx.concat(rows);
    }
  }

  return allTx;
}

/**
 * Helper: ambil transaction_details berdasarkan list transaction_id
 */
async function fetchTransactionDetailsByTxIds(transactionIds) {
  if (!transactionIds || transactionIds.length === 0) return [];

  const uniqueIds = [...new Set(transactionIds)];
  const chunkSize = 200;
  let allRows = [];

  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const chunk = uniqueIds.slice(i, i + chunkSize);

    const rows = await supabaseRequest("transaction_details", {
      select:
        "transaction_id,product_id,quantity,unit_price,discount",
      transaction_id: `in.(${chunk.join(",")})`,
    });

    if (rows && Array.isArray(rows)) {
      allRows = allRows.concat(rows);
    }
  }

  return allRows;
}

/**
 * Helper: ambil produk untuk list product_id
 */
async function fetchProductsByIds(productIds) {
  if (!productIds || productIds.length === 0) return {};

  const uniqueIds = [...new Set(productIds)];
  const chunkSize = 200;
  const map = {};

  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const chunk = uniqueIds.slice(i, i + chunkSize);

    const rows = await supabaseRequest("products", {
      select: "product_id,brand,category,storage,color",
      product_id: `in.(${chunk.join(",")})`,
    });

    if (rows && Array.isArray(rows)) {
      rows.forEach((p) => {
        map[p.product_id] = p;
      });
    }
  }

  return map;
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

/**
 * 🔥 AI SUMMARY HELPER
 * Dipakai oleh AI route: menerima segmentId (mis: "rising-stars")
 * lalu hitung summary numerik & perilaku berbasis data beneran.
 */
export async function getSegmentAISummary(segmentId) {
  if (!segmentId) {
    throw new Error("segmentId is required");
  }

  // 1) Cari metadata segmen di tabel segments
  const segments = await supabaseRequest("segments", {
    select: "segment_id,segment_name,description",
    segment_id: `eq.${segmentId}`,
  });

  if (!segments || segments.length === 0) {
    console.warn(`⚠️ Segment not found for segment_id='${segmentId}'`);
    return null;
  }

  const seg = segments[0];
  const segmentName = seg.segment_name;

  // 2) Ambil semua RFM row untuk segment ini
  const rfmRows = await fetchAllRfmRowsBySegment(
    segmentName,
    "customer_id,recency,frequency,monetary,segment_name,last_purchase_date"
  );

  const count = rfmRows.length;

  if (count === 0) {
    return {
      id: seg.segment_id,
      name: seg.segment_name,
      description: seg.description || "",
      customerCount: 0,
      avgRecency: null,
      avgFrequency: null,
      avgMonetary: null,
      dominantCities: [],
      avgAge: null,
      topBrands: [],
      topCategories: [],
      topStorage: [],
      topColors: [],
      topPaymentMethods: [],
      topShippingMethods: [],
      avgItemsPerOrder: null,
      avgPurchaseIntervalDays: null,
      medianPurchaseIntervalDays: null,
      weekdayVsWeekendShare: { weekday: null, weekend: null },
    };
  }

  // 3) Hitung agregat RFM
  const sumRecency = rfmRows.reduce(
    (sum, row) => sum + Number(row.recency || 0),
    0
  );
  const sumFrequency = rfmRows.reduce(
    (sum, row) => sum + Number(row.frequency || 0),
    0
  );
  const sumMonetary = rfmRows.reduce(
    (sum, row) => sum + Number(row.monetary || 0),
    0
  );

  const avgRecency = Math.round(sumRecency / count);
  const avgFrequency = Number((sumFrequency / count).toFixed(2));
  const avgMonetary = Math.round(sumMonetary / count);

  // 4) Ambil profil customer (untuk city & age)
  const customerIds = rfmRows.map((row) => row.customer_id);
  const profilesMap = await fetchCustomerProfilesByIds(customerIds);
  const profiles = Object.values(profilesMap);

  const cityCounter = {};
  let sumAge = 0;
  let ageCount = 0;

  profiles.forEach((p) => {
    if (p.city) {
      cityCounter[p.city] = (cityCounter[p.city] || 0) + 1;
    }
    if (p.age != null) {
      sumAge += Number(p.age);
      ageCount += 1;
    }
  });

  const dominantCities = Object.entries(cityCounter)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([city]) => city);

  const avgAge = ageCount > 0 ? Math.round(sumAge / ageCount) : null;

  // ==== 5) Perilaku transaksi & produk ====

  // Helper kecil
  const countBy = (arr, keyFn) => {
    const map = {};
    arr.forEach((row) => {
      const key = keyFn(row);
      if (!key) return;
      map[key] = (map[key] || 0) + 1;
    });
    return map;
  };

  const sortTop = (obj, n = 5) =>
    Object.entries(obj)
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(([k]) => k);

  // 5a) Transaksi per customer
  const tx = await fetchTransactionsByCustomerIds(customerIds);

  const paymentCount = countBy(tx, (r) => r.payment_method);
  const shippingCount = countBy(tx, (r) => r.shipping_method);

  const topPaymentMethods = sortTop(paymentCount, 3);
  const topShippingMethods = sortTop(shippingCount, 3);

  // 5b) Items per order
  const txIds = [...new Set(tx.map((t) => t.transaction_id))];
  const txDetails = await fetchTransactionDetailsByTxIds(txIds);

  const itemsPerTx = {};
  txDetails.forEach((d) => {
    if (!itemsPerTx[d.transaction_id]) itemsPerTx[d.transaction_id] = 0;
    itemsPerTx[d.transaction_id] += Number(d.quantity || 0);
  });

  const itemsTxIds = Object.keys(itemsPerTx);
  const totalItems = itemsTxIds.reduce(
    (sum, id) => sum + itemsPerTx[id],
    0
  );
  const avgItemsPerOrder =
    itemsTxIds.length > 0
      ? Number((totalItems / itemsTxIds.length).toFixed(2))
      : null;

  // 5c) Produk: brand, category, storage, color
  const productIds = [
    ...new Set(txDetails.map((d) => d.product_id).filter(Boolean)),
  ];
  const productsMap = await fetchProductsByIds(productIds);

  const brandCount = {};
  const categoryCount = {};
  const storageCount = {};
  const colorCount = {};

  txDetails.forEach((d) => {
    const p = productsMap[d.product_id];
    if (!p) return;

    if (p.brand) brandCount[p.brand] = (brandCount[p.brand] || 0) + 1;
    if (p.category)
      categoryCount[p.category] = (categoryCount[p.category] || 0) + 1;
    if (p.storage)
      storageCount[p.storage] = (storageCount[p.storage] || 0) + 1;
    if (p.color) colorCount[p.color] = (colorCount[p.color] || 0) + 1;
  });

  const topBrands = sortTop(brandCount, 5);
  const topCategories = sortTop(categoryCount, 5);
  const topStorage = sortTop(storageCount, 3);
  const topColors = sortTop(colorCount, 3);

  // 5d) Purchase cycle: interval antar transaksi
  const parseDate = (s) => (s ? new Date(s) : null);
  let totalIntervalDays = 0;
  let intervalCount = 0;
  const intervals = [];

  const txByCustomer = {};
  tx.forEach((t) => {
    if (!txByCustomer[t.customer_id]) txByCustomer[t.customer_id] = [];
    txByCustomer[t.customer_id].push(t);
  });

  Object.values(txByCustomer).forEach((arr) => {
    const sorted = arr
      .map((t) => parseDate(t.transaction_date))
      .filter((d) => d && !Number.isNaN(d.getTime()))
      .sort((a, b) => a - b);

    for (let i = 1; i < sorted.length; i++) {
      const diffDays =
        (sorted[i] - sorted[i - 1]) / (1000 * 60 * 60 * 24);
      if (diffDays >= 0 && diffDays < 365 * 5) {
        totalIntervalDays += diffDays;
        intervalCount += 1;
        intervals.push(diffDays);
      }
    }
  });

  let avgPurchaseIntervalDays = null;
  let medianPurchaseIntervalDays = null;
  if (intervalCount > 0) {
    avgPurchaseIntervalDays = Number(
      (totalIntervalDays / intervalCount).toFixed(1)
    );

    const sortedIntervals = intervals.sort((a, b) => a - b);
    const mid = Math.floor(sortedIntervals.length / 2);
    medianPurchaseIntervalDays =
      sortedIntervals.length % 2 === 0
        ? Number(
            (
              (sortedIntervals[mid - 1] + sortedIntervals[mid]) /
              2
            ).toFixed(1)
          )
        : Number(sortedIntervals[mid].toFixed(1));
  }

  // 5e) Weekday vs weekend share
  let weekday = 0;
  let weekend = 0;
  tx.forEach((t) => {
    const d = parseDate(t.transaction_date);
    if (!d) return;
    const day = d.getDay(); // 0=Sun ... 6=Sat
    if (day === 0 || day === 6) weekend += 1;
    else weekday += 1;
  });

  const totalTx = weekday + weekend;
  const weekdayVsWeekendShare =
    totalTx > 0
      ? {
          weekday: Number((weekday / totalTx).toFixed(2)),
          weekend: Number((weekend / totalTx).toFixed(2)),
        }
      : { weekday: null, weekend: null };

  // 6) Summary final untuk AI
  return {
    id: seg.segment_id,
    name: seg.segment_name,
    description: seg.description || "",
    customerCount: count,

    avgRecency,
    avgFrequency,
    avgMonetary,

    dominantCities,
    avgAge,

    topBrands,
    topCategories,
    topStorage,
    topColors,

    topPaymentMethods,
    topShippingMethods,
    avgItemsPerOrder,

    avgPurchaseIntervalDays,
    medianPurchaseIntervalDays,
    weekdayVsWeekendShare,
  };
}

export default {
  getSegmentsSummary,
  getSegmentCustomers,
  getSegmentAISummary,
};