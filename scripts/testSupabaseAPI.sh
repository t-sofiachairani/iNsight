#!/bin/bash
# Test Supabase REST API - Insert Sample Data

SUPABASE_URL="https://ttbjydvocmzubofowitg.supabase.co"
SUPABASE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0Ymp5ZHZvY216dWJvZm93aXRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQwNTYyNzksImV4cCI6MjA3OTYzMjI3OX0.adxBZSK0BYEn_Ac3rmwSnrE7fKICvAnQlvnUTgjIM1w"

echo "🧪 Testing Supabase REST API Data Flow"
echo "========================================"
echo ""

# 1. Insert Customer
echo "📥 Inserting test customer..."
curl -s -X POST "$SUPABASE_URL/rest/v1/customers" \
  -H "apikey: $SUPABASE_KEY" \
  -H "Authorization: Bearer $SUPABASE_KEY" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{
    "customer_id": "TEST001",
    "name": "Test User",
    "email": "test@example.com",
    "city": "Jakarta",
    "age": 30
  }' | jq .

echo ""
echo "✅ Customer inserted!"
echo ""

# 2. Check if customer exists
echo "🔍 Verifying customer in database..."
curl -s "$SUPABASE_URL/rest/v1/customers?customer_id=eq.TEST001&select=*" \
  -H "apikey: $SUPABASE_KEY" \
  -H "Authorization: Bearer $SUPABASE_KEY" | jq .

echo ""

# 3. Insert RFM features for the customer
echo "📥 Inserting RFM features..."
curl -s -X POST "$SUPABASE_URL/rest/v1/rfm_features" \
  -H "apikey: $SUPABASE_KEY" \
  -H "Authorization: Bearer $SUPABASE_KEY" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d '{
    "customer_id": "TEST001",
    "recency": 10,
    "frequency": 5,
    "monetary": 1500000,
    "segment_name": "Champions",
    "rfm_score": "555",
    "last_purchase_date": "2025-11-27"
  }' | jq .

echo ""
echo "✅ RFM features inserted!"
echo ""

# 4. Query all data
echo "📊 Querying all customers..."
curl -s "$SUPABASE_URL/rest/v1/customers?select=*" \
  -H "apikey: $SUPABASE_KEY" \
  -H "Authorization: Bearer $SUPABASE_KEY" | jq .

echo ""

echo "📊 Querying RFM features..."
curl -s "$SUPABASE_URL/rest/v1/rfm_features?select=*" \
  -H "apikey: $SUPABASE_KEY" \
  -H "Authorization: Bearer $SUPABASE_KEY" | jq .

echo ""
echo "✅ Test completed! Check results above."
