# iNsight Architecture & File Structure

Dokumentasi lengkap tentang struktur project, peran setiap file, dan alur data.

## 📊 Arsitektur Sistem

```
┌─────────────┐      ┌──────────────┐      ┌────────────┐      ┌──────────────┐
│  Frontend   │─────→│   Backend    │─────→│ Supabase   │◄─────│ ML Pipeline  │
│  (React)    │      │ (Express.js) │      │ (REST API) │      │  (Python)    │
└─────────────┘      └──────────────┘      └────────────┘      └──────────────┘
   Port 5173            Port 4000         PostgreSQL DB         RFM Features
```

---

## 📁 Folder Structure

```
iNsight/
├── insight-backend/          # Node.js Express Backend
│   ├── src/
│   │   ├── app.js           # Express app setup
│   │   ├── server.js        # Server entry point
│   │   ├── db.js            # Database pool (legacy, not used)
│   │   │
│   │   ├── config/
│   │   │   ├── db.js                 # PostgreSQL pool config
│   │   │   └── supabase.js           # Supabase REST API client ⭐
│   │   │
│   │   ├── models/
│   │   │   ├── Segment.js            # Segment data model
│   │   │   ├── Customer.js           # Customer data model
│   │   │   └── index.js              # Model exports
│   │   │
│   │   ├── services/
│   │   │   ├── segmentationService.js           # PostgreSQL service (legacy)
│   │   │   ├── segmentationService.supabase.js  # REST API service ⭐
│   │   │   └── segmentationService.test.js      # Mock data for dev
│   │   │
│   │   ├── controllers/
│   │   │   └── segmentationController.js  # HTTP handlers
│   │   │
│   │   ├── routes/
│   │   │   └── segmentationRoutes.js  # API endpoints
│   │   │
│   │   └── middleware/
│   │       ├── errorHandler.js       # Global error handler
│   │       └── index.js              # Middleware exports
│   │
│   ├── .env                 # Environment variables (gitignored)
│   ├── package.json
│   └── nodemon.json         # Auto-reload config
│
├── insight-frontend/        # React + Vite Frontend
│   ├── src/
│   │   ├── components/
│   │   │   └── segmentation/
│   │   │       ├── SegmentationPage.jsx
│   │   │       ├── SegmentList.jsx
│   │   │       ├── SegmentDetail.jsx
│   │   │       └── hooks/
│   │   │           └── useSegmentation.js
│   │   │
│   │   └── api/
│   │       └── segmentApi.js    # Backend API client
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── ml-service/              # Python ML Pipeline
│   ├── rfm_pipeline.py      # RFM calculation script
│   ├── requirements.txt
│   └── migration_create_rfm_tables.sql  # Database schema ⭐
│
├── scripts/                 # Utility scripts ⭐
│   ├── seedSupabase.sh      # Seed test data via REST API
│   └── testSupabaseAPI.sh   # Test REST API endpoints
│
├── DATABASE_SETUP.md        # Database setup guide
├── ARCHITECTURE.md          # This file
├── README.md
└── .env.example

```

---

## 🔄 Data Flow

### 1️⃣ Database Layer (Supabase)

**File:** `ml-service/migration_create_rfm_tables.sql`

```sql
-- 4 Tables created:
┌─────────────────┐
│   customers     │ (Master data)
├─────────────────┤
│ - customer_id   │
│ - name          │
│ - email         │
│ - city, age     │
└─────────────────┘
         ↓
┌─────────────────┐
│  rfm_features   │ (RFM Metrics)
├─────────────────┤
│ - customer_id   │
│ - recency       │
│ - frequency     │
│ - monetary      │
│ - segment_name  │
└─────────────────┘
         ↓
┌─────────────────┐
│   segments      │ (Segment Definitions)
├─────────────────┤
│ - segment_id    │
│ - segment_name  │
│ - description   │
└─────────────────┘
```

### 2️⃣ Backend Service Layer

**File:** `insight-backend/src/services/segmentationService.supabase.js`

```javascript
// REST API Call to Supabase
supabaseRequest("rfm_features", {
  select: "segment_name,recency,frequency,monetary"
})
  ↓
// Raw data: [{segment_name: "Champions", recency: 5, ...}]
  ↓
// Transform via Model
new Segment(rawData).toJSON()
  ↓
// Normalized format: {id: "champions", name: "Champions", customerCount: 4}
```

### 3️⃣ API Response

**File:** `insight-backend/src/controllers/segmentationController.js`

```javascript
GET /api/segments
  ↓
Return: [{
  id: "champions",
  name: "Champions",
  description: "...",
  customerCount: 4,
  avgRecency: 4,
  avgFrequency: 11,
  avgMonetary: 2295000
}]
```

### 4️⃣ Frontend Display

**File:** `insight-frontend/src/components/segmentation/SegmentationPage.jsx`

```javascript
fetch("http://localhost:4000/api/segments")
  ↓
Display segment cards with metrics
```

---

## 🗂️ Peran Setiap File

### Critical (WAJIB)

| File                              | Purpose                 | Status            |
| --------------------------------- | ----------------------- | ----------------- |
| `migration_create_rfm_tables.sql` | Create database schema  | ✅ Created, Ready |
| `supabase.js`                     | REST API client wrapper | ✅ Working        |
| `segmentationService.supabase.js` | Fetch data via REST API | ✅ Working        |
| `segmentationController.js`       | HTTP handlers           | ✅ Working        |

### Models (RECOMMENDED)

| File          | Purpose                      | Status     |
| ------------- | ---------------------------- | ---------- |
| `Segment.js`  | Segment data transformation  | ✅ Working |
| `Customer.js` | Customer data transformation | ✅ Working |

### Development (OPTIONAL)

| File                          | Purpose                   | Status             |
| ----------------------------- | ------------------------- | ------------------ |
| `segmentationService.test.js` | Mock data for offline dev | ✅ Fallback active |
| `seedSupabase.sh`             | Populate test data        | ✅ Executed        |
| `testSupabaseAPI.sh`          | Test REST API             | ✅ Available       |

---

## 🚀 Setup Checklist

- [x] **Database Schema**
  - Run `migration_create_rfm_tables.sql` di Supabase SQL Editor
  - Tables created: customers, transactions, rfm_features, segments
- [x] **Populate Test Data**

  - Run `./scripts/seedSupabase.sh`
  - 6 customers inserted with RFM metrics

- [x] **Backend Service**

  - `supabase.js` configured with REST API
  - `segmentationService.supabase.js` fetches data
  - Models transform data to API format

- [x] **API Endpoints**

  - `GET /api/segments` - List all segments
  - `GET /api/segments/:name/customers` - Get segment customers

- [ ] **Frontend Integration**
  - Connect `useSegmentation()` hook to backend API
  - Display real data from Supabase

---

## 🔧 Environment Variables

**File:** `.env` (insight-backend)

```env
PORT=4000
SUPABASE_URL=https://ttbjydvocmzubofowitg.supabase.co
SUPABASE_KEY=<anon-key>
SUPABASE_DB_URL=postgresql://postgres:<password>@db.ttbjydvocmzubofowitg.supabase.co:5432/postgres
```

---

## 🧪 Testing with Postman

**Recommended:** Use Postman for comprehensive API testing

### Quick Start:

1. Import `postman_collection.json` to Postman
2. Set `SUPABASE_KEY` variable
3. Run test cases

**See:** `POSTMAN_GUIDE.md` for detailed instructions

### Alternative - CLI Testing:

```bash
# Test segments endpoint
curl http://localhost:4000/api/segments | jq .

# Test customers endpoint
curl http://localhost:4000/api/segments/Champions/customers | jq .

# Test Supabase REST API directly (requires SUPABASE_KEY)
curl -H "apikey: $SUPABASE_KEY" https://ttbjydvocmzubofowitg.supabase.co/rest/v1/customers
```

---

## 📈 Data Flow Verification

✅ **Supabase** → REST API ✅

- Successfully fetches customer data

✅ **Service Layer** → Models ✅

- Data transformed to camelCase format

✅ **Backend API** → JSON Response ✅

- Consistent, validated response format

⏳ **Frontend** → Display ⏳

- Ready to integrate

---

## 🔄 Fallback Strategy

```
Try REST API
  ↓ [Success] → Return real data
  ↓ [Error] → Fallback to mock data
  ↓
Mock data loaded from segmentationService.test.js
  ↓
Development continues (offline mode)
```

---

## 📚 Next Steps

1. ✅ Database schema created
2. ✅ Test data seeded
3. ✅ Backend API working with real data
4. ➜ Connect frontend to backend API
5. ➜ Deploy to production

---

**Last Updated:** 2025-11-28  
**Project:** iNsight - RFM Segmentation Analytics  
**Branch:** mongsky
