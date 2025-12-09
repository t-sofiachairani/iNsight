-- Migration: Initial Schema
-- Description: Create all necessary tables for iNsight CRM

-- ============================================
-- CUSTOMERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS customers (
  customer_id SERIAL PRIMARY KEY,
  customer_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  city VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TRANSACTIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS transactions (
  transaction_id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(customer_id) ON DELETE CASCADE,
  transaction_date DATE NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  product_category VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_customer ON transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date);

-- ============================================
-- RFM FEATURES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS rfm_features (
  customer_id INTEGER PRIMARY KEY REFERENCES customers(customer_id) ON DELETE CASCADE,
  recency INTEGER NOT NULL,
  frequency INTEGER NOT NULL,
  monetary DECIMAL(15, 2) NOT NULL,
  segment_name VARCHAR(100),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- SEGMENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS segments (
  segment_id SERIAL PRIMARY KEY,
  segment_name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  total_customers INTEGER DEFAULT 0,
  avg_customer_value DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- EMAIL TEMPLATES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS email_templates (
  template_id SERIAL PRIMARY KEY,
  template_name VARCHAR(255) NOT NULL,
  segment_id VARCHAR(100),
  subject VARCHAR(500) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_templates_segment ON email_templates(segment_id);

-- ============================================
-- EMAIL CAMPAIGNS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS email_campaigns (
  campaign_id SERIAL PRIMARY KEY,
  campaign_name VARCHAR(255) NOT NULL,
  template_id INTEGER REFERENCES email_templates(template_id) ON DELETE SET NULL,
  segment_id VARCHAR(100),
  status VARCHAR(50) DEFAULT 'draft',
  scheduled_at TIMESTAMP,
  sent_at TIMESTAMP,
  total_recipients INTEGER DEFAULT 0,
  total_sent INTEGER DEFAULT 0,
  total_opened INTEGER DEFAULT 0,
  total_clicked INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_email_campaigns_status ON email_campaigns(status);
CREATE INDEX IF NOT EXISTS idx_email_campaigns_segment ON email_campaigns(segment_id);

-- ============================================
-- CUSTOMER RISK SCORES VIEW
-- ============================================
CREATE OR REPLACE VIEW customer_risk_scores AS
SELECT 
  c.customer_id,
  c.customer_name,
  c.email,
  r.recency,
  r.frequency,
  r.monetary,
  r.segment_name,
  -- Risk Score Calculation (0-100)
  CASE 
    WHEN r.recency > 365 THEN 100
    WHEN r.recency > 180 THEN 80
    WHEN r.recency > 90 THEN 60
    WHEN r.recency > 30 THEN 40
    ELSE 20
  END + 
  CASE 
    WHEN r.frequency <= 1 THEN 20
    WHEN r.frequency <= 3 THEN 10
    ELSE 0
  END AS risk_score
FROM customers c
JOIN rfm_features r ON c.customer_id = r.customer_id
WHERE r.segment_name IN ('Sleeping Regulars', 'Price-Sensitive One-Timers')
ORDER BY risk_score DESC;

-- ============================================
-- MIGRATIONS TRACKING TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS schema_migrations (
  id SERIAL PRIMARY KEY,
  migration_name VARCHAR(255) UNIQUE NOT NULL,
  executed_at TIMESTAMP DEFAULT NOW()
);
