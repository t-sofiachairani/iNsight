-- Migration: 003_transactions_products_staging
-- Goal:
-- 1) Tambah kolom agar cocok dengan CSV
-- 2) Tambah products + transaction_details untuk rfm_pipeline.py
-- 3) Tambah staging tables agar import CSV tidak ribet

-- ============================================
-- PATCH CUSTOMERS (match CSV)
-- ============================================
ALTER TABLE IF EXISTS customers
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS age INTEGER,
  ADD COLUMN IF NOT EXISTS preferred_product_id INTEGER;

-- ============================================
-- PATCH TRANSACTIONS (match CSV)
-- existing: transaction_id, customer_id, transaction_date, amount, product_category
-- add: payment_method, shipping_method, delivery_time, coupon_code, city, product_id, sales_factor
-- ============================================
ALTER TABLE IF EXISTS transactions
  ADD COLUMN IF NOT EXISTS payment_method TEXT,
  ADD COLUMN IF NOT EXISTS shipping_method TEXT,
  ADD COLUMN IF NOT EXISTS delivery_time TEXT,
  ADD COLUMN IF NOT EXISTS coupon_code TEXT,
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS product_id INTEGER,
  ADD COLUMN IF NOT EXISTS sales_factor NUMERIC(10,4);

CREATE INDEX IF NOT EXISTS idx_transactions_product_id ON transactions(product_id);

-- ============================================
-- PATCH RFM_FEATURES (match pipeline)
-- pipeline kamu butuh last_purchase_date
-- ============================================
ALTER TABLE IF EXISTS rfm_features
  ADD COLUMN IF NOT EXISTS last_purchase_date DATE;

-- ============================================
-- PRODUCTS TABLE (dibutuhkan rfm_pipeline.py)
-- ============================================
CREATE TABLE IF NOT EXISTS products (
  product_id INTEGER PRIMARY KEY,
  product_name TEXT,
  category TEXT,
  brand TEXT,
  price NUMERIC(15,2),
  storage TEXT,
  color TEXT,
  release_year INTEGER,
  years_since_release INTEGER,
  sales_factor NUMERIC(10,4),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TRANSACTION DETAILS (dibutuhkan rfm_pipeline.py)
-- ============================================
CREATE TABLE IF NOT EXISTS transaction_details (
  transaction_detail_id BIGSERIAL PRIMARY KEY,
  transaction_id INTEGER NOT NULL REFERENCES transactions(transaction_id) ON DELETE CASCADE,
  product_id INTEGER REFERENCES products(product_id),
  quantity INTEGER NOT NULL,
  unit_price NUMERIC(15,2) NOT NULL,
  discount NUMERIC(10,4),
  total NUMERIC(15,2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_td_transaction ON transaction_details(transaction_id);
CREATE INDEX IF NOT EXISTS idx_td_product ON transaction_details(product_id);

-- ============================================
-- STAGING TABLES (kolom ikut CSV biar import gampang)
-- ============================================
CREATE TABLE IF NOT EXISTS customers_staging (
  customer_id INTEGER,
  name TEXT,
  email TEXT,
  address TEXT,
  phone_number TEXT,
  age INTEGER,
  city TEXT,
  preferred_product_id INTEGER
);

CREATE TABLE IF NOT EXISTS transactions_staging (
  transaction_id INTEGER,
  customer_id INTEGER,
  transaction_date DATE,
  total_amount NUMERIC(15,2),
  payment_method TEXT,
  shipping_method TEXT,
  delivery_time TEXT,
  coupon_code TEXT,
  city TEXT,
  product_id INTEGER,
  sales_factor NUMERIC(10,4)
);

CREATE TABLE IF NOT EXISTS transaction_details_staging (
  transaction_id INTEGER,
  product_id INTEGER,
  quantity INTEGER,
  unit_price NUMERIC(15,2),
  discount NUMERIC(10,4),
  total NUMERIC(15,2)
);
