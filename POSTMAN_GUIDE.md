# Postman Testing Guide - iNsight RFM API

Panduan lengkap untuk testing API menggunakan Postman.

## 📥 Import Collection

### Step 1: Download Collection

File sudah tersedia di: `postman_collection.json`

### Step 2: Import ke Postman

1. Buka Postman
2. Click **File** → **Import**
3. Pilih `postman_collection.json`
4. Collection akan muncul di sidebar

## 🔧 Setup Environment Variables

### Step 1: Get Supabase Key

1. Login ke [Supabase Dashboard](https://app.supabase.com)
2. Pilih project: `ttbjydvocmzubofowitg`
3. Go to **Settings** → **API**
4. Copy **anon public key**

### Step 2: Set Variable di Postman

1. Buka collection: **iNsight RFM Segmentation API**
2. Tab **Variables**
3. Replace `YOUR_SUPABASE_ANON_KEY_HERE` dengan key yang sudah di-copy

```
SUPABASE_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📊 Testing Scenarios

### Scenario 1: Test Backend API (Recommended)

**Endpoint:** `http://localhost:4000/api/segments`

**Steps:**

1. Make sure backend server running: `npm run dev`
2. Open Postman → **Segmentation folder**
3. Click **Get All Segments**
4. Click **Send**

**Expected Response:**

```json
{
  "status": "success",
  "data": [
    {
      "id": "champions",
      "name": "Champions",
      "description": "Loyal customers with high value and recent activity",
      "customerCount": 4,
      "avgRecency": 4,
      "avgFrequency": 11,
      "avgMonetary": 2295000
    }
  ]
}
```

---

### Scenario 2: Test Supabase REST API (Direct)

**Endpoint:** `https://ttbjydvocmzubofowitg.supabase.co/rest/v1/...`

**Steps:**

1. Buka **Supabase REST API (Direct) folder**
2. Verify variables sudah set dengan SUPABASE_KEY
3. Click **Get All Customers**
4. Click **Send**

**Expected Response:**

```json
[
  {
    "customer_id": "TEST001",
    "name": "Test Customer",
    "email": "test@email.com",
    "city": "Jakarta",
    "age": 30,
    "created_at": "2025-11-28T10:00:00+00:00",
    "updated_at": "2025-11-28T10:00:00+00:00"
  }
]
```

---

## 🧪 Test Cases

### ✅ Test 1: Get All Segments

```
Method: GET
URL: http://localhost:4000/api/segments
Expected: 200 OK, returns 3 segments (Champions, At Risk, Lost)
```

### ✅ Test 2: Get Champions Customers

```
Method: GET
URL: http://localhost:4000/api/segments/Champions/customers
Expected: 200 OK, returns 4 customers
```

### ✅ Test 3: Get At Risk Customers

```
Method: GET
URL: http://localhost:4000/api/segments/At%20Risk/customers
Expected: 200 OK, returns 1 customer
```

### ✅ Test 4: Get Lost Customers

```
Method: GET
URL: http://localhost:4000/api/segments/Lost/customers
Expected: 200 OK, returns 1 customer
```

### ✅ Test 5: Direct Supabase - Get Customers

```
Method: GET
URL: https://ttbjydvocmzubofowitg.supabase.co/rest/v1/customers
Headers:
  - apikey: {{SUPABASE_KEY}}
  - Authorization: Bearer {{SUPABASE_KEY}}
Expected: 200 OK, returns all customers
```

### ✅ Test 6: Insert Test Customer (Supabase Direct)

```
Method: POST
URL: https://ttbjydvocmzubofowitg.supabase.co/rest/v1/customers
Headers:
  - apikey: {{SUPABASE_KEY}}
  - Authorization: Bearer {{SUPABASE_KEY}}
  - Content-Type: application/json
  - Prefer: return=representation
Body:
{
  "customer_id": "POSTMAN_TEST_001",
  "name": "Postman Test",
  "email": "postman@test.com",
  "city": "Jakarta",
  "age": 30
}
Expected: 201 Created
```

---

## 🔍 Troubleshooting

### ❌ 401 Unauthorized (Supabase Direct)

**Cause:** SUPABASE_KEY tidak valid atau tidak di-set

**Solution:**

1. Verify key di Supabase Settings
2. Update variable di Postman
3. Pastikan Bearer token format benar

### ❌ 502 Bad Gateway (Backend API)

**Cause:** Backend server tidak running

**Solution:**

```bash
cd insight-backend
npm run dev
```

### ❌ Connection Timeout

**Cause:** Network issue atau firewall

**Solution:**

1. Check internet connection
2. Verify port 4000 bukan di-block
3. Test direct Supabase API dulu

### ❌ CORS Error

**Cause:** Backend belum configure CORS untuk frontend

**Solution:**

- Verify CORS middleware sudah aktif di `app.js`
- Check Access-Control-Allow-Origin header

---

## 📋 Collection Structure

```
iNsight RFM Segmentation API
├── Segmentation (Backend API)
│   ├── Get All Segments
│   ├── Get Champions Customers
│   ├── Get At Risk Customers
│   ├── Get Lost Customers
│   └── Get Loyal Customers
│
└── Supabase REST API (Direct)
    ├── Get All Customers
    ├── Get All RFM Features
    ├── Get All Segments
    └── Insert Test Customer

Variables:
├── SUPABASE_KEY
└── BASE_URL
```

---

## 💡 Best Practices

1. **Always set Variables first** - Pastikan SUPABASE_KEY sudah di-update
2. **Test Backend first** - Verify backend running sebelum test Supabase direct
3. **Use Environments** - Buat environment terpisah untuk dev/prod
4. **Save Responses** - Save response sebagai contoh untuk dokumentasi
5. **Document Custom Tests** - Add description untuk custom test cases

---

## 🚀 Workflow

```
1. npm run dev (Start backend)
   ↓
2. Open Postman
   ↓
3. Import postman_collection.json
   ↓
4. Set SUPABASE_KEY variable
   ↓
5. Run test cases
   ↓
6. Verify responses
   ↓
7. Debug jika ada error
```

---

**Created:** 2025-11-29  
**Project:** iNsight - RFM Segmentation Analytics  
**Testing Tool:** Postman v11.x+
