#!/bin/bash
# Seed Supabase with Complete Sample Data via REST API

SUPABASE_URL="https://ttbjydvocmzubofowitg.supabase.co"
SUPABASE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0Ymp5ZHZvY216dWJvZm93aXRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwNTYyNzksImV4cCI6MjA3OTYzMjI3OX0.adxBZSK0BYEn_Ac3rmwSnrE7fKICvAnQlvnUTgjIM1w"

echo "🌱 Seeding Supabase Database with Sample Data"
echo "=============================================="
echo ""

# Insert Customers
echo "📥 Inserting customers..."
curl -s -X POST "$SUPABASE_URL/rest/v1/customers" \
  -H "apikey: $SUPABASE_KEY" \
  -H "Authorization: Bearer $SUPABASE_KEY" \
  -H "Content-Type: application/json" \
  -H "Prefer: resolution=merge-duplicates" \
  -d '[
    {"customer_id": "CUST001", "name": "Budi Santoso", "email": "budi.santoso@email.com", "city": "Jakarta", "age": 35},
    {"customer_id": "CUST002", "name": "Siti Nurhaliza", "email": "siti.nurhaliza@email.com", "city": "Bandung", "age": 28},
    {"customer_id": "CUST003", "name": "Rudi Hartono", "email": "rudi.hartono@email.com", "city": "Surabaya", "age": 42},
    {"customer_id": "CUST004", "name": "Dewi Lestari", "email": "dewi.lestari@email.com", "city": "Yogyakarta", "age": 31},
    {"customer_id": "CUST005", "name": "Ari Wijaya", "email": "ari.wijaya@email.com", "city": "Medan", "age": 45}
  ]' > /dev/null 2>&1

echo "✓ 5 customers inserted"

# Insert RFM Features
echo "📥 Inserting RFM features..."
curl -s -X POST "$SUPABASE_URL/rest/v1/rfm_features" \
  -H "apikey: $SUPABASE_KEY" \
  -H "Authorization: Bearer $SUPABASE_KEY" \
  -H "Content-Type: application/json" \
  -H "Prefer: resolution=merge-duplicates" \
  -d '[
    {"customer_id": "CUST001", "recency": 2, "frequency": 12, "monetary": 2500000, "segment_name": "Champions", "rfm_score": "555", "last_purchase_date": "2025-11-26"},
    {"customer_id": "CUST002", "recency": 4, "frequency": 10, "monetary": 1980000, "segment_name": "Champions", "rfm_score": "554", "last_purchase_date": "2025-11-24"},
    {"customer_id": "CUST003", "recency": 1, "frequency": 15, "monetary": 3200000, "segment_name": "Champions", "rfm_score": "555", "last_purchase_date": "2025-11-27"},
    {"customer_id": "CUST004", "recency": 29, "frequency": 4, "monetary": 750000, "segment_name": "At Risk", "rfm_score": "312", "last_purchase_date": "2025-10-30"},
    {"customer_id": "CUST005", "recency": 100, "frequency": 2, "monetary": 350000, "segment_name": "Lost", "rfm_score": "112", "last_purchase_date": "2025-08-20"}
  ]' > /dev/null 2>&1

echo "✓ 5 RFM features inserted"
echo ""

# Verify data
echo "📊 Data Summary:"
echo "----------------"

# Count customers
CUST_COUNT=$(curl -s "$SUPABASE_URL/rest/v1/customers?select=customer_id" \
  -H "apikey: $SUPABASE_KEY" \
  -H "Authorization: Bearer $SUPABASE_KEY" | jq '. | length')
echo "  Total Customers: $CUST_COUNT"

# Count RFM features by segment
echo ""
echo "  Segments:"
curl -s "$SUPABASE_URL/rest/v1/rfm_features?select=segment_name,customer_id" \
  -H "apikey: $SUPABASE_KEY" \
  -H "Authorization: Bearer $SUPABASE_KEY" | jq -r '
  group_by(.segment_name) | 
  .[] | 
  "    - \(.[0].segment_name): \(length) customers"
'

echo ""
echo "✅ Database seeding completed!"
echo ""
echo "🔗 Test your API:"
echo "   curl http://localhost:4000/api/segments"
