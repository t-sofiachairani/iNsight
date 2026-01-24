// src/services/dashboardService.js
import { query } from "../config/db.js";

export const getDashboardStats = async () => {
  // KPI from rfm_features
  const kpiRes = await query(`
    SELECT
      COUNT(*)::int AS total_customers,
      COALESCE(AVG(monetary), 0) AS avg_monetary,
      SUM(CASE WHEN recency > 180 THEN 1 ELSE 0 END)::int AS churn_risk_count
    FROM rfm_features;
  `);

  const { total_customers, avg_monetary, churn_risk_count } = kpiRes.rows[0] || {
    total_customers: 0,
    avg_monetary: 0,
    churn_risk_count: 0,
  };

  const churnRiskPercentage =
    total_customers > 0 ? (churn_risk_count / total_customers) * 100 : 0;

  // email campaign summary
  const campRes = await query(`
    SELECT
      COALESCE(SUM(total_sent), 0)::int AS total_sent,
      COALESCE(SUM(total_clicked), 0)::int AS total_clicked
    FROM email_campaigns;
  `);

  const totalSent = campRes.rows[0]?.total_sent || 0;
  const totalClicked = campRes.rows[0]?.total_clicked || 0;
  const campaignConversion = totalSent > 0 ? (totalClicked / totalSent) * 100 : 0;

  // segment distribution
  const segRes = await query(`
    SELECT segment_name, COUNT(*)::int AS count
    FROM rfm_features
    GROUP BY segment_name
    ORDER BY count DESC;
  `);

  const segments = {};
  for (const row of segRes.rows) segments[row.segment_name || "Unknown"] = row.count;

  return {
    kpi: {
      totalCustomers: total_customers,
      avgCustomerValue: Math.round(Number(avg_monetary) || 0),
      churnRisk: churnRiskPercentage.toFixed(1),
      campaignConversion: campaignConversion.toFixed(1),
    },
    segments,
  };
};

export const getPreviousMonthStats = async () => {
  const res = await query(`
    WITH bounds AS (
      SELECT
        date_trunc('month', NOW())::date AS this_month_start,
        (date_trunc('month', NOW()) - interval '1 month')::date AS last_month_start
    )
    SELECT
      SUM(CASE WHEN t.transaction_date >= b.this_month_start THEN 1 ELSE 0 END)::int AS this_month_txn,
      SUM(CASE WHEN t.transaction_date >= b.last_month_start AND t.transaction_date < b.this_month_start THEN 1 ELSE 0 END)::int AS last_month_txn,
      COALESCE(SUM(CASE WHEN t.transaction_date >= b.this_month_start THEN t.amount ELSE 0 END),0) AS this_month_revenue,
      COALESCE(SUM(CASE WHEN t.transaction_date >= b.last_month_start AND t.transaction_date < b.this_month_start THEN t.amount ELSE 0 END),0) AS last_month_revenue
    FROM transactions t
    CROSS JOIN bounds b;
  `);

  const r = res.rows[0] || {
    this_month_txn: 0,
    last_month_txn: 0,
    this_month_revenue: 0,
    last_month_revenue: 0,
  };

  const customerGrowth =
    r.last_month_txn > 0 ? ((r.this_month_txn - r.last_month_txn) / r.last_month_txn) * 100 : 0;

  const revenueGrowth =
    Number(r.last_month_revenue) > 0
      ? ((Number(r.this_month_revenue) - Number(r.last_month_revenue)) / Number(r.last_month_revenue)) * 100
      : 0;

  return {
    customerGrowth: customerGrowth.toFixed(1),
    revenueGrowth: revenueGrowth.toFixed(1),
  };
};
