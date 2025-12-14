# 📡 Referensi API - Dokumentasi Lengkap

> Dokumentasi API komprehensif untuk iNsight Backend

**Base URL:** `http://localhost:4000` (Development)
**Production URL:** `https://api.yourdomain.com`
**Versi**: 1.0.0
**Terakhir Diperbarui**: 14 Desember 2025

---

## 📑 Daftar Isi

1. [Autentikasi](#autentikasi)
2. [Format Response](#format-response)
3. [Penanganan Error](#penanganan-error)
4. [API Segmentasi](#api-segmentasi)
5. [API Email CMS](#api-email-cms)
6. [API Layanan AI](#api-layanan-ai)
7. [API Early Warning](#api-early-warning)
8. [Limit Rate](#limit-rate)
9. [Testing](#testing)

---

## 🔐 Autentikasi

**Versi Saat Ini:** Tidak memerlukan autentikasi (v1.0)

**Direncanakan (v2.0):**
- Autentikasi API Key
- Auth berbasis JWT token
- Dukungan OAuth 2.0

**Headers:**
```http
Content-Type: application/json
Accept: application/json
```

---

## 📦 Format Response

### Response Sukses

Semua response sukses mengikuti struktur ini:

```json
{
  "status": "success",
  "data": { ... },
  "meta": { ... },      // Opsional: paginasi, jumlah
  "timestamp": "2025-12-14T10:30:00.000Z"
}
```

### Response Error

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

## ❌ Penanganan Error

### Kode Status HTTP

| Kode | Arti | Deskripsi |
|------|---------|-------------|
| 200 | OK | Request berhasil |
| 201 | Created | Resource berhasil dibuat |
| 400 | Bad Request | Parameter request tidak valid |
| 404 | Not Found | Resource tidak ditemukan |
| 500 | Internal Server Error | Error server |
| 503 | Service Unavailable | Layanan sementara tidak tersedia (misal, AI) |

### Kode Error Umum

```json
{
  "code": "VALIDATION_ERROR",
  "message": "Field yang diperlukan hilang"
}

{
  "code": "NOT_FOUND",
  "message": "Resource tidak ditemukan"
}

{
  "code": "API_KEY_INVALID",
  "message": "API key Google tidak valid atau kadaluarsa"
}
```

---

## 📊 API Segmentasi

Base path: `/api/segmentation`

### 1. Dapatkan Semua Segmen

Dapatkan daftar semua segmen pelanggan dengan statistik.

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

**Kode Status:**
- `200 OK` - Sukses
- `500 Internal Server Error` - Error database

---

### 2. Dapatkan Pelanggan Segmen

Dapatkan daftar pelanggan di segmen tertentu.

**Endpoint:** `GET /api/segmentation/segments/:name/customers`

**Parameters:**

| Parameter | Tipe | Lokasi | Diperlukan | Deskripsi |
|-----------|------|----------|----------|-------------|
| `name` | string | Path | Ya | Nama segmen (URL-encoded) |
| `page` | integer | Query | Tidak | Nomor halaman (default: 1) |
| `limit` | integer | Query | Tidak | Hasil per halaman (default: 20) |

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

**Kode Status:**
- `200 OK` - Sukses
- `404 Not Found` - Segmen tidak ada
- `500 Internal Server Error` - Error database

---

## 📧 API Email CMS

Base path: `/api/email`

### 1. Dapatkan Semua Template

Dapatkan daftar semua template email.

**Endpoint:** `GET /api/email/templates`

**Query Parameters:**

| Parameter | Tipe | Diperlukan | Deskripsi |
|-----------|------|----------|-------------|
| `segment_id` | string | Tidak | Filter berdasarkan segmen |
| `status` | string | Tidak | Filter berdasarkan status (draft, active, archived) |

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

**Kode Status:**
- `200 OK` - Sukses
- `500 Internal Server Error` - Error database

---

### 2. Dapatkan Template berdasarkan ID

Dapatkan satu template email berdasarkan ID.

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

**Kode Status:**
- `200 OK` - Sukses
- `404 Not Found` - Template tidak ditemukan
- `500 Internal Server Error` - Error database

---

### 3. Buat Template

Buat template email baru.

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
  "message": "Template berhasil dibuat",
  "timestamp": "2025-12-14T10:35:00.000Z"
}
```

**Field yang Diperlukan:**
- `template_name` (string)
- `subject` (string)
- `body` (string)

**Field Opsional:**
- `segment_id` (string)
- `status` (string, default: "draft")
- `created_by` (string)
- `tags` (array of strings)

**Kode Status:**
- `201 Created` - Template dibuat
- `400 Bad Request` - Error validasi
- `500 Internal Server Error` - Error database

---

### 4. Update Template

Update template email yang ada.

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

**Field yang Dapat Diupdate:**
- `template_name`
- `subject`
- `body`
- `segment_id`
- `status`
- `tags`

**Kode Status:**
- `200 OK` - Template diperbarui
- `404 Not Found` - Template tidak ditemukan
- `500 Internal Server Error` - Error database

---

### 5. Hapus Template

Hapus template email.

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
  "message": "Template berhasil dihapus",
  "timestamp": "2025-12-14T10:45:00.000Z"
}
```

**Kode Status:**
- `200 OK` - Template dihapus
- `404 Not Found` - Template tidak ditemukan
- `500 Internal Server Error` - Error database

---

### 6. Dapatkan Semua Kampanye

Dapatkan daftar semua kampanye email.

**Endpoint:** `GET /api/email/campaigns`

**Query Parameters:**

| Parameter | Tipe | Diperlukan | Deskripsi |
|-----------|------|----------|-------------|
| `status` | string | Tidak | Filter berdasarkan status (draft, scheduled, sending, sent) |
| `segment_id` | string | Tidak | Filter berdasarkan segmen |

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

### 7. Dapatkan Kampanye berdasarkan ID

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

### 8. Buat Kampanye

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
  "message": "Kampanye berhasil dibuat",
  "timestamp": "2025-12-14T11:00:00.000Z"
}
```

---

### 9. Update Kampanye

**Endpoint:** `PATCH /api/email/campaigns/:id`

**Request Body:**
```json
{
  "status": "scheduled",
  "scheduled_at": "2025-01-02T10:00:00.000Z"
}
```

---

### 10. Dapatkan Statistik Kampanye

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

## 🤖 API Layanan AI

Base path: `/api/ai`

### 1. Tingkatkan Konten Email

Gunakan Google Gemini AI untuk meningkatkan konten email.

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

**Field yang Diperlukan:**
- `content` atau `body` (string) - Konten email yang akan ditingkatkan

**Field Opsional:**
- `subject` (string) - Subject line email
- `segment` (string) - Segmen pelanggan target
- `context` (string) - Konteks tambahan untuk AI

**Kode Status:**
- `200 OK` - Sukses
- `400 Bad Request` - Field yang diperlukan hilang
- `500 Internal Server Error` - Error layanan AI
- `503 Service Unavailable` - API key tidak valid

**Response Error (Masalah API Key):**
```json
{
  "status": "error",
  "message": "Layanan AI saat ini tidak tersedia. API key perlu diperbarui.",
  "code": "API_KEY_INVALID",
  "instructions": "Silakan dapatkan Google Gemini API key baru dari https://aistudio.google.com/app/apikey",
  "error": "Google API key dilaporkan bocor atau tidak valid"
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

**Field yang Diperlukan:**
- `segmentId` (string) - Identifier segmen

**Kode Status:**
- `200 OK` - Sukses
- `400 Bad Request` - segmentId hilang
- `404 Not Found` - Segmen tidak ditemukan
- `500 Internal Server Error` - Generate AI gagal
- `503 Service Unavailable` - Error API key
- `504 Gateway Timeout` - Timeout request AI

---

### 3. Generate Strategi AI

Generate strategi marketing untuk segmen.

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

**Field yang Diperlukan:**
- `segmentId` (string) - Identifier segmen

**Kode Status:**
- `200 OK` - Sukses
- `400 Bad Request` - segmentId hilang
- `404 Not Found` - Segmen tidak ditemukan
- `500 Internal Server Error` - Generate AI gagal

---

## ⚠️ API Early Warning

Base path: `/api/early-warning`

### 1. Dapatkan Pelanggan Berisiko Tinggi

Dapatkan daftar pelanggan berisiko.

**Endpoint:** `GET /api/early-warning`

**Query Parameters:**

| Parameter | Tipe | Default | Deskripsi |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Nomor halaman |
| `limit` | integer | 20 | Hasil per halaman |
| `threshold` | integer | 50 | Skor risiko minimum |
| `segment` | string | null | Filter berdasarkan nama segmen |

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

**Kode Status:**
- `200 OK` - Sukses
- `500 Internal Server Error` - Error database

---

### 2. Kirim Intervensi Manual

Kirim email intervensi ke pelanggan berisiko.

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
  "message": "Email berhasil dikirim ke John Doe",
  "data": {
    "success": true,
    "customer_name": "John Doe",
    "template_name": "Win-back Sleeping Regulars",
    "segment": "Price-Sensitive One-Timers"
  },
  "timestamp": "2025-12-14T11:25:00.000Z"
}
```

**Field yang Diperlukan:**
- `customer_id` (string)
- `email` (string)

**Kode Status:**
- `200 OK` - Email terkirim
- `400 Bad Request` - Field yang diperlukan hilang
- `404 Not Found` - Pelanggan tidak ditemukan atau tidak ada template tersedia
- `500 Internal Server Error` - Pengiriman email gagal

---

## 🚦 Limit Rate

### Limit Default

| Endpoint | Limit | Window |
|----------|-------|--------|
| Semua endpoint `/api/*` | 100 request | 15 menit |
| Endpoint `/api/ai/*` | 20 request | 1 jam |

### Headers

Informasi limit rate dikembalikan di header response:

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1702550400
```

### Response Limit Rate Terlampaui

```json
{
  "status": "error",
  "message": "Terlalu banyak request dari IP ini",
  "code": "RATE_LIMIT_EXCEEDED",
  "retry_after": 900
}
```

---

## 🧪 Testing

### Menggunakan cURL

**Test API Segmentasi:**
```bash
curl -X GET http://localhost:4000/api/segmentation/segments
```

**Test Pembuatan Template Email:**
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

**Test Peningkatan AI:**
```bash
curl -X POST http://localhost:4000/api/ai/improve-email \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Sale",
    "content": "We have products on sale.",
    "segment": "Premium Loyalist"
  }'
```

### Menggunakan Postman

1. Import collection (buat dari dokumentasi ini)
2. Set variabel base URL: `{{baseUrl}} = http://localhost:4000`
3. Test semua endpoint

### Menggunakan httpie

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

**Ditambahkan:**
- API segmentasi lengkap
- Operasi CRUD Email CMS
- Peningkatan konten AI
- Generate persona AI
- Generate strategi AI
- Sistem early warning
- Rate limiting

**Direncanakan untuk v2.0:**
- Autentikasi (API keys, JWT)
- Webhooks untuk event kampanye
- Operasi bulk
- Filtering & pencarian lanjutan
- Endpoint analytics

---

## 📞 Dukungan

**Issues:** Laporkan bug via GitHub Issues
**Dokumentasi:** Periksa folder `/docs` untuk panduan detail
**Status API:** Monitor di endpoint `/health` (segera hadir)

---

**Status**: ✅ **Lengkap & Siap Produksi**
**Versi**: 1.0.0
**Terakhir Diperbarui**: 14 Desember 2025

---

_API RESTful yang dirancang dengan kejelasan, konsistensi, dan pengalaman developer dalam pikiran_
