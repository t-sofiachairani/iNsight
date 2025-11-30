-- Migration: Create RFM Segmentation Tables
-- Description: Create database schema for RFM analysis and customer segmentation
-- Version: 1.0
-- Created: 2025-11-28

-- Table: customers
-- Description: Customer master data
CREATE TABLE IF NOT EXISTS customers (
  customer_id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  city VARCHAR(100),
  age INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: transactions
-- Description: Customer transaction history
CREATE TABLE IF NOT EXISTS transactions (
  transaction_id SERIAL PRIMARY KEY,
  customer_id VARCHAR(50) NOT NULL REFERENCES customers(customer_id) ON DELETE CASCADE,
  transaction_date DATE NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

-- Table: rfm_features
-- Description: RFM (Recency, Frequency, Monetary) calculated features
CREATE TABLE IF NOT EXISTS rfm_features (
  rfm_id SERIAL PRIMARY KEY,
  customer_id VARCHAR(50) NOT NULL UNIQUE REFERENCES customers(customer_id) ON DELETE CASCADE,
  recency INT,  -- Days since last purchase
  frequency INT,  -- Number of purchases
  monetary DECIMAL(15, 2),  -- Total spent
  segment_name VARCHAR(50),  -- Segment classification
  rfm_score VARCHAR(10),  -- RFM score (e.g., "111", "555")
  last_purchase_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: segments
-- Description: Segment definitions and metadata
CREATE TABLE IF NOT EXISTS segments (
  segment_id VARCHAR(50) PRIMARY KEY,
  segment_name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  criteria JSONB,  -- JSON criteria for segment
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_transactions_customer_id ON transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_rfm_features_customer_id ON rfm_features(customer_id);
CREATE INDEX IF NOT EXISTS idx_rfm_features_segment_name ON rfm_features(segment_name);
CREATE INDEX IF NOT EXISTS idx_segments_segment_name ON segments(segment_name);

-- Insert sample segments
INSERT INTO segments (segment_id, segment_name, description) VALUES
  ('champions', 'Champions', 'Loyal customers with high value and recent activity'),
  ('loyal', 'Loyal', 'Good customers with consistent purchases'),
  ('potential', 'Potential', 'Good value customers but need reactivation'),
  ('atrisk', 'At Risk', 'Was valuable but declining activity'),
  ('lost', 'Lost', 'No recent purchases'),
  ('newbie', 'Newbie', 'New customers')
ON CONFLICT (segment_id) DO NOTHING;

-- Create views for easier querying

-- View: Customer segment summary
CREATE OR REPLACE VIEW customer_segment_summary AS
SELECT 
  s.segment_name,
  COUNT(r.customer_id) as customer_count,
  ROUND(AVG(r.recency)::numeric, 2) as avg_recency,
  ROUND(AVG(r.frequency)::numeric, 2) as avg_frequency,
  ROUND(AVG(r.monetary)::numeric, 2) as avg_monetary
FROM rfm_features r
LEFT JOIN segments s ON s.segment_name = r.segment_name
GROUP BY s.segment_name;

-- View: Top customers by monetary value
CREATE OR REPLACE VIEW top_customers_by_value AS
SELECT 
  c.customer_id,
  c.name,
  c.email,
  r.recency,
  r.frequency,
  r.monetary,
  r.segment_name,
  r.last_purchase_date
FROM customers c
JOIN rfm_features r ON c.customer_id = r.customer_id
ORDER BY r.monetary DESC
LIMIT 100;
