/**
 * Dashboard Service
 * Get overview statistics and analytics
 */

import { supabaseRequest } from '../config/db.js';

/**
 * Helper: Fetch ALL rows from rfm_features with pagination
 */
async function fetchAllRfmRows(selectFields) {
  const pageSize = 1000;
  let offset = 0;
  let allRows = [];

  while (true) {
    const page = await supabaseRequest('rfm_features', {
      select: selectFields,
      limit: pageSize,
      offset,
    });

    if (!page || page.length === 0) break;

    allRows = allRows.concat(page);

    if (page.length < pageSize) break; // last page
    offset += pageSize;
  }

  return allRows;
}

/**
 * Helper: Fetch all email campaigns with pagination
 */
async function fetchAllCampaigns() {
  const pageSize = 1000;
  let offset = 0;
  let allRows = [];

  while (true) {
    const page = await supabaseRequest('email_campaigns', {
      select: 'total_sent,total_opened,total_clicked',
      limit: pageSize,
      offset,
    });

    if (!page || page.length === 0) break;

    allRows = allRows.concat(page);

    if (page.length < pageSize) break;
    offset += pageSize;
  }

  return allRows;
}

/**
 * Get dashboard overview statistics
 */
export const getDashboardStats = async () => {
  try {
    // 1. Get all RFM features for calculations (fetch ALL with pagination)
    const rfmData = await fetchAllRfmRows('customer_id,recency,frequency,monetary,segment_name');

    // 2. Total Segmented Customers (customers with RFM data)
    const totalCustomers = rfmData.length;

    // 3. Calculate Average Customer Value (average monetary)
    const avgMonetary = rfmData.length > 0
      ? rfmData.reduce((sum, row) => sum + (row.monetary || 0), 0) / rfmData.length
      : 0;

    // 4. Calculate Churn Risk (customers with high recency)
    const churnRiskCount = rfmData.filter(row => {
      const recency = row.recency || 0;
      return recency > 180; // More than 6 months inactive
    }).length;
    const churnRiskPercentage = totalCustomers > 0
      ? (churnRiskCount / totalCustomers) * 100
      : 0;

    // 5. Get Email Campaign Stats (with pagination)
    const campaigns = await fetchAllCampaigns();
    
    const totalSent = campaigns.reduce((sum, c) => sum + (c.total_sent || 0), 0);
    const totalClicked = campaigns.reduce((sum, c) => sum + (c.total_clicked || 0), 0);
    const campaignConversion = totalSent > 0 ? (totalClicked / totalSent) * 100 : 0;

    // 6. Segment Distribution
    const segmentCounts = {};
    rfmData.forEach(row => {
      const segment = row.segment_name || 'Unknown';
      segmentCounts[segment] = (segmentCounts[segment] || 0) + 1;
    });

    return {
      kpi: {
        totalCustomers,
        avgCustomerValue: Math.round(avgMonetary),
        churnRisk: churnRiskPercentage.toFixed(1),
        campaignConversion: campaignConversion.toFixed(1)
      },
      segments: segmentCounts
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

/**
 * Helper: Fetch transactions with pagination
 */
async function fetchAllTransactions(filter) {
  const pageSize = 1000;
  let offset = 0;
  let allRows = [];

  while (true) {
    const page = await supabaseRequest('transactions', {
      select: 'transaction_id,customer_id,transaction_date,amount',
      ...filter,
      limit: pageSize,
      offset,
    });

    if (!page || page.length === 0) break;

    allRows = allRows.concat(page);

    if (page.length < pageSize) break;
    offset += pageSize;
  }

  return allRows;
}

/**
 * Get previous month comparison data
 */
export const getPreviousMonthStats = async () => {
  try {
    // Get transactions from previous month
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const oneMonthAgoStr = oneMonthAgo.toISOString().split('T')[0];

    const transactions = await fetchAllTransactions({
      transaction_date: `gte.${oneMonthAgoStr}`
    });

    // Calculate growth metrics
    const thisMonth = transactions.filter(t => {
      const tDate = new Date(t.transaction_date);
      return tDate.getMonth() === new Date().getMonth();
    });

    const lastMonth = transactions.filter(t => {
      const tDate = new Date(t.transaction_date);
      return tDate.getMonth() === oneMonthAgo.getMonth();
    });

    const customerGrowth = lastMonth.length > 0
      ? ((thisMonth.length - lastMonth.length) / lastMonth.length) * 100
      : 0;

    const thisMonthRevenue = thisMonth.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
    const lastMonthRevenue = lastMonth.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
    
    const revenueGrowth = lastMonthRevenue > 0
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
      : 0;

    return {
      customerGrowth: customerGrowth.toFixed(1),
      revenueGrowth: revenueGrowth.toFixed(1)
    };
  } catch (error) {
    console.error('Error fetching previous month stats:', error);
    return {
      customerGrowth: '0.0',
      revenueGrowth: '0.0'
    };
  }
};
