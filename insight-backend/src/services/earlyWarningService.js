/**
 * Early Warning Service
 * Business logic for churn prediction and risk analysis
 */

import { supabaseRequest } from '../config/db.js';

/**
 * Helper: Ambil profil customer berdasarkan ID
 * (Mengikuti pola segmentationService)
 */
async function fetchCustomerProfilesByIds(customerIds) {
  if (!customerIds || customerIds.length === 0) return {};

  const uniqueIds = [...new Set(customerIds)];
  // Batasi chunk jika perlu, tapi untuk simpel kita fetch langsung
  // karena biasanya early warning dilimit 50-100 user teratas
  const rows = await supabaseRequest('customers', {
    select: 'customer_id,name,email,city,phone_number',
    customer_id: `in.(${uniqueIds.join(',')})`,
  });

  const profileMap = {};
  if (rows && Array.isArray(rows)) {
    rows.forEach((row) => {
      profileMap[row.customer_id] = row;
    });
  }
  return profileMap;
}

/**
 * Calculate Risk Score (0-100)
 * Logic:
 * 1. Recency (Bobot 50%): Semakin lama tidak belanja (>90 hari), risiko makin tinggi.
 * 2. Frequency (Bobot 30%): Semakin jarang belanja (frekuensi rendah), risiko makin tinggi.
 * 3. Monetary (Bobot 20%): Spending kecil lebih mudah churn dibanding big spender.
 */
function calculateRiskScore(rfm) {
  const { recency, frequency, monetary, segment_name } = rfm;

  // 1. Recency Score (Max 50 poin)
  // Misal: Jika recency > 180 hari, dianggap risiko maksimal untuk komponen ini.
  const recencyScore = Math.min((recency / 180) * 50, 50);

  // 2. Frequency Score (Max 30 poin)
  // Frequency 1 = risiko tinggi (30 poin). Frequency tinggi = risiko rendah.
  // Rumus: 30 dibagi frequency.
  const frequencyScore = Math.min(30 / (frequency || 1), 30);

  // 3. Monetary Score (Max 20 poin)
  // Monetary rendah (< 1 juta) risiko tinggi. Monetary tinggi risiko rendah.
  // Logika terbalik: Jika monetary kecil, poin risiko besar.
  let monetaryScore = 0;
  if (monetary < 5000000) monetaryScore = 20;       // < 5 Juta
  else if (monetary < 15000000) monetaryScore = 10; // < 15 Juta
  else monetaryScore = 5;                           // > 15 Juta (Sultan, jarang churn)

  // 4. Segment Multiplier (Faktor Pengali berdasarkan Clustering K-Means)
  let baseScore = recencyScore + frequencyScore + monetaryScore;
  
  // Boost score berdasarkan segmen K-Means
  if (segment_name === 'Sleeping Regulars') baseScore += 15;        // Sangat Bahaya
  if (segment_name === 'Price-Sensitive One-Timers') baseScore += 10; // Bahaya
  
  // Cap score max 100
  return Math.min(Math.round(baseScore), 100);
}

/**
 * Get High Risk Customers
 * Mengambil data RFM, menghitung risiko, dan mengembalikan daftar user yang rawan churn.
 */
export async function getHighRiskCustomers(filters = {}) {
  try {
    // 1. Ambil data RFM dari tabel rfm_features
    // Kita filter segment yang memang rawan churn secara default
    const options = {
      select: 'customer_id,recency,frequency,monetary,segment_name,last_purchase_date',
      order: 'recency.desc', // Urutkan yang paling lama menghilang
      limit: 100, // Ambil 100 teratas saja
    };

    // Jika ada filter segmen spesifik dari frontend
    if (filters.segment_name) {
      options.segment_name = `eq.${filters.segment_name}`;
    } else {
      // Default: Fokus ke segmen bermasalah
      options.segment_name = `in.("Sleeping Regulars","Price-Sensitive One-Timers","At Risk")`;
    }

    const rfmRows = await supabaseRequest('rfm_features', options);

    if (!rfmRows || rfmRows.length === 0) {
      return [];
    }

    // 2. Ambil Profil Customer (Nama, Email)
    const customerIds = rfmRows.map((r) => r.customer_id);
    const profiles = await fetchCustomerProfilesByIds(customerIds);

    // 3. Gabungkan Data & Hitung Risiko
    const results = rfmRows.map((row) => {
      const profile = profiles[row.customer_id] || {};
      const riskScore = calculateRiskScore(row);

      return {
        customer_id: row.customer_id,
        name: profile.name || 'Unknown Customer',
        email: profile.email || '-',
        city: profile.city || '-',
        phone: profile.phone_number || '-',
        segment_name: row.segment_name,
        risk_score: riskScore, // Skor 0-100
        risk_level: riskScore > 80 ? 'Critical' : (riskScore > 50 ? 'High' : 'Medium'),
        rfm_details: {
          recency: row.recency,
          frequency: row.frequency,
          monetary: row.monetary,
          last_purchase: row.last_purchase_date
        }
      };
    });

    // Kembalikan hanya yang risikonya di atas ambang batas (misal > 50%)
    return results.filter(r => r.risk_score > 40).sort((a, b) => b.risk_score - a.risk_score);

  } catch (error) {
    console.error('❌ Error in getHighRiskCustomers:', error.message);
    throw error;
  }
}

export default {
  getHighRiskCustomers,
};
