/**
 * Dashboard Service
 * Get overview statistics and analytics
 */

import { supabaseRequest } from '../config/db.js';

/**
 * Get dashboard overview statistics
 */
export const getDashboardStats = async () => {
  try {
    // 1. Total Customers
    const customersCount = await supabaseRequest('customers', {
      select: 'customer_id',
      returnCount: true
    });
    const totalCustomers = customersCount.count || 0;

    // 2. Get all RFM features for calculations
    const rfmData = await supabaseRequest('rfm_features', {
      select: 'customer_id,recency,frequency,monetary,segment_name',
      limit: 10000
    });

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

    // 5. Get Email Campaign Stats
    const campaigns = await supabaseRequest('email_campaigns', {
      select: 'total_sent,total_opened,total_clicked',
      limit: 1000
    });
    
    const totalSent = campaigns.reduce((sum, c) => sum + (c.total_sent || 0), 0);
    const totalClicked = campaigns.reduce((sum, c) => sum + (c.total_clicked || 0), 0);
    const campaignConversion = totalSent > 0 ? (totalClicked / totalSent) * 100 : 0;

    // 6. Segment Distribution
    const segmentCounts = {};
    rfmData.forEach(row => {
      const segment = row.segment_name || 'Unknown';
      segmentCounts[segment] = (segmentCounts[segment] || 0) + 1;
    });

    // 7. Customer Value Tiers (based on monetary)
    const sortedByMonetary = [...rfmData].sort((a, b) => (b.monetary || 0) - (a.monetary || 0));
    const top1Percent = Math.ceil(totalCustomers * 0.01);
    const top5Percent = Math.ceil(totalCustomers * 0.05);
    const top20Percent = Math.ceil(totalCustomers * 0.20);

    const valueTiers = {
      platinum: top1Percent,
      gold: top5Percent - top1Percent,
      silver: top20Percent - top5Percent
    };

    // 8. Transaction Patterns (based on frequency)
    const bigSpenders = rfmData.filter(r => (r.monetary || 0) > avgMonetary * 2).length;
    const frequentBuyers = rfmData.filter(r => (r.frequency || 0) > 5).length;
    const seasonalBuyers = rfmData.filter(r => (r.frequency || 0) <= 3 && (r.frequency || 0) > 0).length;

    return {
      kpi: {
        totalCustomers,
        avgCustomerValue: Math.round(avgMonetary),
        churnRisk: churnRiskPercentage.toFixed(1),
        campaignConversion: campaignConversion.toFixed(1)
      },
      segments: segmentCounts,
      valueTiers,
      transactionPatterns: {
        bigSpenders,
        frequentBuyers,
        seasonalBuyers
      }
    };
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

/**
 * Get previous month comparison data
 */
export const getPreviousMonthStats = async () => {
  try {
    // Get transactions from previous month
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const oneMonthAgoStr = oneMonthAgo.toISOString().split('T')[0];

    const transactions = await supabaseRequest('transactions', {
      select: 'transaction_id,customer_id,transaction_date,amount',
      transaction_date: `gte.${oneMonthAgoStr}`,
      limit: 10000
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
