
# 📡 API Reference - Complete Documentation

> Comprehensive API documentation for iNsight Backend

**Base URL:** `http://localhost:4000` (Development)
**Production URL:** `https://api.yourdomain.com`
**Version**: 1.0.0
**Last Updated**: December 14, 2025

---


## 📑 Table of Contents

1. [Authentication](#authentication)
2. [Response Format](#response-format)
3. [Error Handling](#error-handling)
4. [Segmentation API](#segmentation-api)
5. [Email CMS API](#email-cms-api)
6. [AI Service API](#ai-service-api)
7. [Early Warning API](#early-warning-api)
8. [Rate Limiting](#rate-limiting)
9. [Testing](#testing)

---


## 🔐 Authentication

**Current Version:** No authentication required (v1.0)

**Planned (v2.0):**
- API Key authentication
- JWT token-based auth
- OAuth 2.0 support

**Headers:**
```http
Content-Type: application/json
Accept: application/json
```

---


## 📦 Response Format

### Success Response

All successful responses follow this structure:

```json
{
  "status": "success",
  "data": { ... },
  "meta": { ... },      // Optional: pagination, count
  "timestamp": "2025-12-14T10:30:00.000Z"
}
```


### Error Response

```json
{
  "status": "error",
  "message": "Pesan error yang dapat dibaca manusia",
  "error": "Detail error teknis",
  "code": "ERROR_CODE",  // Opsional
  "timestamp": "2025-12-14T10:30:00.000Z"
}
```

---


## ❌ Error Handling

### HTTP Status Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request parameters |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Service temporarily unavailable (e.g., AI) |

### Common Error Codes

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Required field is missing"
}

{
  "code": "NOT_FOUND",
  "message": "Resource not found"
}

{
  "code": "API_KEY_INVALID",
  "message": "Google API key is invalid or expired"
}
```

---

## 📊 Segmentation API

Base path: `/api/segmentation`

### 1. Get All Segments

Retrieve a list of all customer segments with statistics.

**Endpoint:** `GET /api/segmentation/segments`

**Request:**
```http
GET /api/segmentation/segments HTTP/1.1
Host: localhost:4000
Content-Type: application/json
```

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "segment_id": "premium-loyalist",
      "segment_name": "Premium Loyalist",
      "description": "Premium Loyalist",
      "customer_count": 239,
      "avg_recency": 15.3,
      "avg_frequency": 8.2,
      "avg_monetary": 25430000,
      "total_revenue": 6077670000
    },
    {
      "segment_id": "rising-stars",
      "segment_name": "Rising Stars",
      "description": "Rising Stars",
      "customer_count": 6894,
      "avg_recency": 45.6,
      "avg_frequency": 3.8,
      "avg_monetary": 11250000,
      "total_revenue": 77558250000
    },
    {
      "segment_id": "sleeping-regulars",
      "segment_name": "Sleeping Regulars",
      "description": "Sleeping Regulars",
      "customer_count": 15267,
      "avg_recency": 189.4,
      "avg_frequency": 4.1,
      "avg_monetary": 9870000,
      "total_revenue": 150686490000
    },
    {
      "segment_id": "price-sensitive-one-timers",
      "segment_name": "Price-Sensitive One-Timers",
      "description": "Price-Sensitive One-Timers",
      "customer_count": 18743,
      "avg_recency": 267.8,
      "avg_frequency": 1.3,
      "avg_monetary": 4560000,
      "total_revenue": 85468080000
    }
  ],
  "timestamp": "2025-12-14T10:30:00.000Z"
}
```


**Status Codes:**
- `200 OK` - Success
- `500 Internal Server Error` - Database error

---

### 2. Get Segment Customers

Retrieve a list of customers in a specific segment.

**Endpoint:** `GET /api/segmentation/segments/:name/customers`

**Parameters:**

| Parameter | Type | Location | Required | Description |
|-----------|------|----------|----------|-------------|
| `name` | string | Path | Yes | Segment name (URL-encoded) |
| `page` | integer | Query | No | Page number (default: 1) |
| `limit` | integer | Query | No | Results per page (default: 20) |

**Request:**
```http
GET /api/segmentation/segments/Premium%20Loyalist/customers?page=1&limit=10 HTTP/1.1
Host: localhost:4000
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "segment_name": "Premium Loyalist",
    "customers": [
      {
        "customer_id": "C00001",
        "customer_name": "John Doe",
        "email": "john@example.com",
        "phone": "+62812345678",
        "city": "Jakarta",
        "recency": 15,
        "frequency": 8,
        "monetary": 25000000,
        "last_purchase_date": "2025-11-30T00:00:00.000Z"
      },
      {
        "customer_id": "C00042",
        "customer_name": "Jane Smith",
        "email": "jane@example.com",
        "phone": "+62823456789",
        "city": "Surabaya",
        "recency": 22,
        "frequency": 12,
        "monetary": 38500000,
        "last_purchase_date": "2025-11-23T00:00:00.000Z"
      }
    ]
  },
  "meta": {
    "page": 1,
    "limit": 10,
    "total_customers": 239,
    "total_pages": 24
  },
  "timestamp": "2025-12-14T10:30:00.000Z"
}
```


**Status Codes:**
- `200 OK` - Success
- `404 Not Found` - Segment not found
- `500 Internal Server Error` - Database error

---

## 📧 Email CMS API

Base path: `/api/email`

### 1. Get All Templates

Retrieve a list of all email templates.

**Endpoint:** `GET /api/email/templates`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `segment_id` | string | No | Filter by segment |
| `status` | string | No | Filter by status (draft, active, archived) |

**Request:**
```http
GET /api/email/templates?status=active HTTP/1.1
Host: localhost:4000
```

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "template_id": "template_1765250228259",
      "template_name": "Win-back Sleeping Regulars",
      "subject": "We Miss You! Come Back with Exclusive 20% Off",
      "body": "Hi {customer_name},\n\nIt's been a while...",
      "segment_id": "sleeping-regulars",
      "status": "active",
      "created_at": "2025-12-09T10:30:28.259Z",
      "updated_at": "2025-12-09T10:30:28.259Z",
      "created_by": "system",
      "tags": ["win-back", "discount", "sleeping"]
    }
  ],
  "count": 1,
  "timestamp": "2025-12-14T10:30:00.000Z"
}
```


**Status Codes:**
- `200 OK` - Success
- `500 Internal Server Error` - Database error

---

### 2. Get Template by ID

Retrieve a single email template by ID.

**Endpoint:** `GET /api/email/templates/:id`

**Request:**
```http
GET /api/email/templates/template_1765250228259 HTTP/1.1
Host: localhost:4000
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "template_id": "template_1765250228259",
    "template_name": "Win-back Sleeping Regulars",
    "subject": "We Miss You! Come Back with Exclusive 20% Off",
    "body": "Hi {customer_name},\n\nIt's been a while since your last visit...",
    "segment_id": "sleeping-regulars",
    "status": "active",
    "created_at": "2025-12-09T10:30:28.259Z",
    "updated_at": "2025-12-09T10:30:28.259Z",
    "created_by": "system",
    "tags": ["win-back", "discount", "sleeping"]
  },
  "timestamp": "2025-12-14T10:30:00.000Z"
}
```


**Status Codes:**
- `200 OK` - Success
- `404 Not Found` - Template not found
- `500 Internal Server Error` - Database error

---

### 3. Create Template

Create a new email template.

**Endpoint:** `POST /api/email/templates`

**Request Body:**
```json
{
  "template_name": "Welcome Email - Premium Loyalist",
  "subject": "Welcome to VIP Club, {customer_name}!",
  "body": "Dear {customer_name},\n\nThank you for being a valued customer...",
  "segment_id": "premium-loyalist",
  "status": "active",
  "created_by": "admin",
  "tags": ["welcome", "vip", "premium"]
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "template_id": "template_1765250300000",
    "template_name": "Welcome Email - Premium Loyalist",
    "subject": "Welcome to VIP Club, {customer_name}!",
    "body": "Dear {customer_name},\n\nThank you for being a valued customer...",
    "segment_id": "premium-loyalist",
    "status": "active",
    "created_at": "2025-12-14T10:35:00.000Z",
    "updated_at": "2025-12-14T10:35:00.000Z",
    "created_by": "admin",
    "tags": ["welcome", "vip", "premium"]
  },
  "message": "Template created successfully",
  "timestamp": "2025-12-14T10:35:00.000Z"
}
```


**Required Fields:**
- `template_name` (string)
- `subject` (string)
- `body` (string)

**Optional Fields:**
- `segment_id` (string)
- `status` (string, default: "draft")
- `created_by` (string)
- `tags` (array of strings)


**Status Codes:**
- `201 Created` - Template created
- `400 Bad Request` - Validation error
- `500 Internal Server Error` - Database error

---


### 4. Update Template

Update an existing email template.

**Endpoint:** `PATCH /api/email/templates/:id`

**Request:**
```http
PATCH /api/email/templates/template_1765250228259 HTTP/1.1
Host: localhost:4000
Content-Type: application/json

{
  "subject": "Updated Subject Line",
  "status": "archived"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "template_id": "template_1765250228259",
    "template_name": "Win-back Sleeping Regulars",
    "subject": "Updated Subject Line",
    "body": "Hi {customer_name}...",
    "segment_id": "sleeping-regulars",
    "status": "archived",
    "created_at": "2025-12-09T10:30:28.259Z",
    "updated_at": "2025-12-14T10:40:00.000Z",
    "created_by": "system",
    "tags": ["win-back", "discount"]
  },
  "message": "Template berhasil diperbarui",
  "timestamp": "2025-12-14T10:40:00.000Z"
}
```


**Updatable Fields:**
- `template_name`
- `subject`
- `body`
- `segment_id`
- `status`
- `tags`


**Status Codes:**
- `200 OK` - Template updated
- `404 Not Found` - Template not found
- `500 Internal Server Error` - Database error

---


### 5. Delete Template

Delete an email template.

**Endpoint:** `DELETE /api/email/templates/:id`

**Request:**
```http
DELETE /api/email/templates/template_1765250228259 HTTP/1.1
Host: localhost:4000
```

**Response:**
```json
{
  "status": "success",
  "message": "Template deleted successfully",
  "timestamp": "2025-12-14T10:45:00.000Z"
}
```


**Status Codes:**
- `200 OK` - Template deleted
- `404 Not Found` - Template not found
- `500 Internal Server Error` - Database error

---

### 6. Get All Campaigns

Retrieve a list of all email campaigns.

**Endpoint:** `GET /api/email/campaigns`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `status` | string | No | Filter by status (draft, scheduled, sending, sent) |
| `segment_id` | string | No | Filter by segment |

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "campaign_id": 1,
      "campaign_name": "December Win-back Campaign",
      "template_id": "template_1765250228259",
      "segment_id": "sleeping-regulars",
      "status": "sent",
      "scheduled_at": "2025-12-10T08:00:00.000Z",
      "sent_at": "2025-12-10T08:05:23.000Z",
      "total_recipients": 15267,
      "total_sent": 15200,
      "total_opened": 3800,
      "total_clicked": 570,
      "created_at": "2025-12-09T15:00:00.000Z"
    }
  ],
  "count": 1,
  "timestamp": "2025-12-14T10:50:00.000Z"
}
```

---

### 7. Get Campaign by ID

**Endpoint:** `GET /api/email/campaigns/:id`

**Response:**
```json
{
  "status": "success",
  "data": {
    "campaign_id": 1,
    "campaign_name": "December Win-back Campaign",
    "template_id": "template_1765250228259",
    "segment_id": "sleeping-regulars",
    "status": "sent",
    "scheduled_at": "2025-12-10T08:00:00.000Z",
    "sent_at": "2025-12-10T08:05:23.000Z",
    "total_recipients": 15267,
    "total_sent": 15200,
    "total_opened": 3800,
    "total_clicked": 570,
    "created_at": "2025-12-09T15:00:00.000Z"
  },
  "timestamp": "2025-12-14T10:50:00.000Z"
}
```

---

### 8. Create Campaign

**Endpoint:** `POST /api/email/campaigns`

**Request Body:**
```json
{
  "campaign_name": "January New Year Campaign",
  "template_id": "template_1765250228259",
  "segment_id": "premium-loyalist",
  "status": "draft",
  "scheduled_at": "2025-01-01T08:00:00.000Z"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "campaign_id": 2,
    "campaign_name": "January New Year Campaign",
    "template_id": "template_1765250228259",
    "segment_id": "premium-loyalist",
    "status": "draft",
    "scheduled_at": "2025-01-01T08:00:00.000Z",
    "created_at": "2025-12-14T11:00:00.000Z"
  },
  "message": "Campaign created successfully",
  "timestamp": "2025-12-14T11:00:00.000Z"
}
```

---

### 9. Update Campaign

**Endpoint:** `PATCH /api/email/campaigns/:id`

**Request Body:**
```json
{
  "status": "scheduled",
  "scheduled_at": "2025-01-02T10:00:00.000Z"
}
```

---

### 10. Get Campaign Statistics

**Endpoint:** `GET /api/email/campaigns/:id/stats`

**Response:**
```json
{
  "status": "success",
  "data": {
    "campaign_id": 1,
    "campaign_name": "December Win-back Campaign",
    "total_recipients": 15267,
    "total_sent": 15200,
    "total_opened": 3800,
    "total_clicked": 570,
    "open_rate": 25.0,
    "click_rate": 15.0,
    "conversion_rate": 3.75,
    "bounce_rate": 0.44,
    "unsubscribe_rate": 0.13
  },
  "timestamp": "2025-12-14T11:00:00.000Z"
}
```

---

## 🤖 AI Service API

Base path: `/api/ai`

### 1. Improve Email Content

Use Google Gemini AI to enhance email content.

**Endpoint:** `POST /api/ai/improve-email`

**Request Body:**
```json
{
  "subject": "Special Offer for You",
  "content": "We have great products on sale. Check them out.",
  "segment": "Premium Loyalist",
  "context": "Holiday promotion campaign"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "improvedSubject": "Exclusive VIP Holiday Sale: Premium Products Just for You! 🎁",
    "improvedContent": "Dear Valued VIP Customer,\n\nAs one of our most loyal customers, we're thrilled to offer you exclusive early access to our Holiday Sale!\n\nDiscover premium products handpicked just for you, with discounts up to 40% off.\n\n✨ Exclusive VIP Benefits:\n- Free express shipping\n- Extended return period\n- Priority customer support\n\nDon't miss this limited-time opportunity!\n\n[Shop VIP Sale Now]\n\nWarm regards,\nThe iNsight Team",
    "suggestions": [
      "Added personalization and VIP language",
      "Enhanced call-to-action clarity",
      "Included specific benefits and urgency"
    ]
  },
  "timestamp": "2025-12-14T11:05:00.000Z"
}
```


**Required Fields:**
- `content` or `body` (string) - Email content to be improved

**Optional Fields:**
- `subject` (string) - Email subject line
- `segment` (string) - Target customer segment
- `context` (string) - Additional context for AI

**Status Codes:**
- `200 OK` - Success
- `400 Bad Request` - Required field missing
- `500 Internal Server Error` - AI service error
- `503 Service Unavailable` - Invalid API key

**Error Response (API Key Issue):**
```json
{
  "status": "error",
  "message": "AI service is currently unavailable. API key needs to be updated.",
  "code": "API_KEY_INVALID",
  "instructions": "Please obtain a new Google Gemini API key from https://aistudio.google.com/app/apikey",
  "error": "Google API key reported as leaked or invalid"
}
```

---

### 2. Generate Persona AI

Generate persona pelanggan untuk segmen.

**Endpoint:** `POST /api/ai/segment/persona`

**Request Body:**
```json
{
  "segmentId": "premium-loyalist"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "personaName": "Budi Santoso Wijaya",
    "tagline": "Loyal VIP customer yang menghargai kualitas premium",
    "description": "Budi adalah seorang profesional sukses yang menghargai kualitas dan layanan premium. Ia rutin membeli iPhone terbaru untuk diri sendiri dan keluarga, serta tidak ragu mengeluarkan budget besar untuk produk berkualitas.",
    "behaviorTraits": [
      "Membeli secara rutin setiap 45-60 hari dengan rata-rata 8 transaksi per tahun",
      "Preferensi brand: iPhone Pro Max series dengan storage tertinggi (512GB, 1TB)",
      "Lebih suka berbelanja di hari kerja (Selasa-Kamis) pada jam kantor",
      "Membeli beberapa item sekaligus untuk keluarga atau hadiah"
    ],
    "motivations": [
      "Kualitas dan performa tinggi",
      "Status dan prestise",
      "Layanan pelanggan yang excellent",
      "Eksklusivitas dan early access"
    ],
    "painPoints": [
      "Tidak suka menunggu, mengharapkan pengiriman cepat",
      "Sensitif terhadap kualitas layanan",
      "Butuh personalisasi dan perhatian khusus"
    ],
    "dataSignals": {
      "dominantCities": ["Jakarta", "Surabaya", "Bandung"],
      "topBrands": ["iPhone 15 Pro Max", "iPhone 14 Pro Max"],
      "topColors": ["Natural Titanium", "Black Titanium"],
      "topStorage": ["1TB", "512GB"],
      "topPaymentMethods": ["Credit Card", "Debit Card"],
      "avgPurchaseIntervalDays": 45,
      "weekdayVsWeekendShare": {
        "weekday": 75,
        "weekend": 25
      }
    }
  },
  "timestamp": "2025-12-14T11:10:00.000Z"
}
```


**Required Fields:**
- `segmentId` (string) - Segment identifier

**Status Codes:**
- `200 OK` - Success
- `400 Bad Request` - segmentId missing
- `404 Not Found` - Segment not found
- `500 Internal Server Error` - AI generation failed
- `503 Service Unavailable` - API key error
- `504 Gateway Timeout` - AI request timeout

---

### 3. Generate AI Strategy

Generate marketing strategy for a segment.

**Endpoint:** `POST /api/ai/segment/strategy`

**Request Body:**
```json
{
  "segmentId": "sleeping-regulars"
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "title": "Win-back Strategy untuk Sleeping Regulars",
    "positioning": "Posisikan brand sebagai partner setia yang selalu ingat dan menghargai pelanggan. Fokus pada relationship dan value, bukan hanya transaksi.",
    "keyMessages": [
      "We miss you - personal dan emosional",
      "Exclusive welcome-back offer khusus untuk returning customers",
      "What's new - showcase produk baru sejak terakhir mereka berbelanja",
      "No pressure - soft approach tanpa pushy sales"
    ],
    "shortTermPlays": [
      "Win-back email dengan diskon 20% (COMEBACK20), valid 7 hari",
      "SMS reminder 3 hari sebelum voucher expired",
      "Retargeting ads di Facebook/Instagram menampilkan produk favorit mereka",
      "WhatsApp broadcast (dengan consent) untuk high-value sleeping customers"
    ],
    "longTermPlays": [
      "Loyalty program dengan point redemption untuk re-activated customers",
      "Birthday campaign dengan special gift",
      "Quarterly check-in emails dengan new arrivals",
      "VIP upgrade path untuk customers yang kembali aktif"
    ],
    "dataDrivenTriggers": [
      "Auto-trigger win-back email 90 hari setelah last purchase",
      "Escalation campaign: Day 90 (gentle), Day 120 (aggressive), Day 150 (final)",
      "Segment berdasarkan previous purchase value: High-value (25% discount), Medium (20%), Low (15%)",
      "Time-based: Send pada hari favorit mereka berbelanja (weekday vs weekend)",
      "Product-based: Recommend iPhone upgrade based on device they purchased 2+ years ago"
    ]
  },
  "timestamp": "2025-12-14T11:15:00.000Z"
}
```


**Required Fields:**
- `segmentId` (string) - Segment identifier

**Status Codes:**
- `200 OK` - Success
- `400 Bad Request` - segmentId missing
- `404 Not Found` - Segment not found
- `500 Internal Server Error` - AI generation failed

---

## ⚠️ Early Warning API

Base path: `/api/early-warning`

### 1. Get High-Risk Customers

Retrieve a list of high-risk customers.

**Endpoint:** `GET /api/early-warning`

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Page number |
| `limit` | integer | 20 | Results per page |
| `threshold` | integer | 50 | Minimum risk score |
| `segment` | string | null | Filter by segment name |

**Request:**
```http
GET /api/early-warning?page=1&limit=20&threshold=70&segment=Sleeping%20Regulars HTTP/1.1
Host: localhost:4000
```

**Response:**
```json
{
  "status": "success",
  "data": [
    {
      "customer_id": "C00123",
      "customer_name": "John Doe",
      "email": "john@example.com",
      "recency": 250,
      "frequency": 1,
      "monetary": 5500000,
      "segment_name": "Price-Sensitive One-Timers",
      "risk_score": 100
    },
    {
      "customer_id": "C00456",
      "customer_name": "Jane Smith",
      "email": "jane@example.com",
      "recency": 95,
      "frequency": 4,
      "monetary": 12000000,
      "segment_name": "Sleeping Regulars",
      "risk_score": 60
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total_data": 2,
    "total_pages": 1
  },
  "timestamp": "2025-12-14T11:20:00.000Z"
}
```


**Status Codes:**
- `200 OK` - Success
- `500 Internal Server Error` - Database error

---

### 2. Send Manual Intervention

Send intervention email to high-risk customers.

**Endpoint:** `POST /api/early-warning/send`

**Request Body:**
```json
{
  "customer_id": "C00123",
  "email": "john@example.com"
}
```

**Response:**
```json
{
  "status": "success",
  "message": "Email sent successfully to John Doe",
  "data": {
    "success": true,
    "customer_name": "John Doe",
    "template_name": "Win-back Sleeping Regulars",
    "segment": "Price-Sensitive One-Timers"
  },
  "timestamp": "2025-12-14T11:25:00.000Z"
}
```


**Required Fields:**
- `customer_id` (string)
- `email` (string)

**Status Codes:**
- `200 OK` - Email sent
- `400 Bad Request` - Required field missing
- `404 Not Found` - Customer not found or no template available
- `500 Internal Server Error` - Email sending failed

---


## 🚦 Rate Limiting

### Default Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| All `/api/*` endpoints | 100 requests | 15 minutes |
| `/api/ai/*` endpoint | 20 requests | 1 hour |

### Headers

Rate limit information is returned in the response headers:

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1702550400
```

### Rate Limit Exceeded Response

```json
{
  "status": "error",
  "message": "Too many requests from this IP",
  "code": "RATE_LIMIT_EXCEEDED",
  "retry_after": 900
}
```

---


## 🧪 Testing

### Using cURL

**Test Segmentation API:**
```bash
curl -X GET http://localhost:4000/api/segmentation/segments
```

**Test Create Email Template:**
```bash
curl -X POST http://localhost:4000/api/email/templates \
  -H "Content-Type: application/json" \
  -d '{
    "template_name": "Test Template",
    "subject": "Test Subject",
    "body": "Test content",
    "segment_id": "premium-loyalist",
    "status": "draft"
  }'
```

**Test AI Enhancement:**
```bash
curl -X POST http://localhost:4000/api/ai/improve-email \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Sale",
    "content": "We have products on sale.",
    "segment": "Premium Loyalist"
  }'
```

### Using Postman

1. Import collection (create from this documentation)
2. Set base URL variable: `{{baseUrl}} = http://localhost:4000`
3. Test all endpoints

### Using httpie

```bash
# Install httpie
pip install httpie

# Test endpoints
http GET localhost:4000/api/segmentation/segments

http POST localhost:4000/api/email/templates \
  template_name="Test" \
  subject="Test" \
  body="Test content" \
  status="draft"
```

---


## 📝 Changelog

### v1.0.0 (2025-12-14)

**Added:**
- Complete segmentation API
- Email CMS CRUD operations
- AI content enhancement
- AI persona generation
- AI strategy generation
- Early warning system
- Rate limiting

**Planned for v2.0:**
- Authentication (API keys, JWT)
- Webhooks for campaign events
- Bulk operations
- Advanced filtering & search
- Analytics endpoint

---


## 📞 Support

**Issues:** Report bugs via GitHub Issues
**Documentation:** Check the `/docs` folder for detailed guides
**API Status:** Monitor at `/health` endpoint (coming soon)

---

**Status**: ✅ **Complete & Production Ready**
**Version**: 1.0.0
**Last Updated**: December 14, 2025

---

_RESTful API designed with clarity, consistency, and developer experience in mind_
