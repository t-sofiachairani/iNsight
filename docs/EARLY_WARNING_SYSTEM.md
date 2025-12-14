
# ⚠️ Early Warning System - Churn Prevention

> Proactive customer retention system to identify and engage high-risk customers

**Version**: 1.0.0
**Last Updated**: December 14, 2025
**Status**: ✅ Production Ready

---


## 📑 Table of Contents

1. [Summary](#summary)
2. [How It Works](#how-it-works)
3. [Risk Scoring Algorithm](#risk-scoring-algorithm)
4. [Database View](#database-view)
5. [API Endpoints](#api-endpoints)
6. [Frontend Interface](#frontend-interface)
7. [Intervention Strategies](#intervention-strategies)
8. [Case Studies](#case-studies)
9. [Configuration](#configuration)
10. [Best Practices](#best-practices)

---


## 🎯 Summary

The Early Warning System is a **proactive churn prevention** feature that identifies customers at high risk of churn (stopping purchases) and enables the marketing team to intervene in a timely manner.

### Key Features

- ✅ **Automatic Risk Detection** - Real-time calculation of customer risk scores
- ✅ **Targeted Segments** - Focus on "Sleeping Regulars" and "Price-Sensitive One-Timers"
- ✅ **Manual Intervention** - Send direct emails to at-risk customers
- ✅ **Pagination Support** - Efficient handling of large customer lists
- ✅ **Segment Filtering** - View risk by customer segment
- ✅ **Customizable Threshold** - Adjust risk threshold to match strategy

### Business Value

| Metric | Impact |
|--------|--------|
| **Churn Reduction** | Potential decrease of 15-25% |
| **Customer Lifetime Value** | 20-30% increase through retention |
| **Win-back Rate** | 10-20% of dormant customers |
| **ROI** | Rp 5 returned for every Rp 1 spent on retention |

---


## ⚙️ How It Works

### System Architecture

```
┌─────────────────┐
│  RFM Features   │  ← Data dari Pipeline ML
│  (Database)     │
└────────┬────────┘

         │
         ▼
┌─────────────────┐
│  Penilaian      │  ← Algoritma kalkulasi risk_score
│  Risiko         │
│  (SQL View)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Backend API    │  ← Filter, paginasi, sort
│  (Service)      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Frontend UI    │  ← Tampilan, filter, kirim email
│  (React)        │
└─────────────────┘
```


### Data Flow

1. **RFM Pipeline** runs (weekly/monthly) → Updates `rfm_features` table
2. **Database View** (`customer_risk_scores`) auto-calculates risk scores
3. **Backend API** queries the view with filters (threshold, segment, pagination)
4. **Frontend** displays high-risk customers in a sortable table
5. **User Action** clicks "Send Email" → Triggers intervention email

---


## 🧮 Risk Scoring Algorithm

### Formula

Risk score is calculated based on **Recency** and **Frequency**:

```sql
risk_score = recency_score + frequency_score

DIMANA:
  recency_score = CASE
    WHEN recency > 365 THEN 100  -- 1+ tahun tidak aktif
    WHEN recency > 180 THEN 80   -- 6+ bulan tidak aktif
    WHEN recency > 90  THEN 60   -- 3+ bulan tidak aktif
    WHEN recency > 30  THEN 40   -- 1+ bulan tidak aktif
    ELSE 20                      -- Aktif (< 30 hari)
  END

  frequency_score = CASE
    WHEN frequency <= 1 THEN 20  -- Pembeli satu kali
    WHEN frequency <= 3 THEN 10  -- Pembeli jarang
    ELSE 0                       -- Pembeli reguler (4+)
  END
```


### Risk Score Range

| Score | Level | Description | Required Action |
|-------|-------|-------------|----------------|
| **100-120** | 🔴 Critical | Inactive > 1 year, one-time buyer | Urgent win-back campaign |
| **80-99** | 🟠 High | Inactive 6+ months | Aggressive re-engagement |
| **60-79** | 🟡 Medium | Inactive 3+ months | Gentle reminder |
| **40-59** | 🟢 Low | Inactive 1+ month | Close monitoring |
| **< 40** | ⚪ Minimal | Active customer | No action needed |


### Calculation Examples

**Customer A:**
```
Recency: 250 days (6-12 months)
Frequency: 1 purchase
→ recency_score = 80
→ frequency_score = 20
→ risk_score = 100 (Critical)
```

**Customer B:**
```
Recency: 95 days (3 months)
Frequency: 4 purchases
→ recency_score = 60
→ frequency_score = 0
→ risk_score = 60 (Medium)
```

**Customer C:**
```
Recency: 25 days (active)
Frequency: 2 purchases
→ recency_score = 20
→ frequency_score = 10
→ risk_score = 30 (Minimal)
```

---


## 🗄️ Database View

### View Definition

The Early Warning System uses a **PostgreSQL View** for real-time risk calculation:

```sql
CREATE OR REPLACE VIEW customer_risk_scores AS
SELECT
  c.customer_id,
  c.customer_name,
  c.email,
  r.recency,
  r.frequency,
  r.monetary,
  r.segment_name,

  -- Kalkulasi Skor Risiko (0-120)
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
```


### Why Use a View?

- ✅ **Real-time Calculation** - No need to store risk scores separately
- ✅ **Always Up-to-date** - Automatically reflects latest RFM data
- ✅ **No Additional Storage** - Calculated on-the-fly
- ✅ **Easily Modified** - Change formula without migration
- ✅ **Query Optimization** - PostgreSQL can optimize view queries


### Targeted Segments

Only includes customers from:
- **Sleeping Regulars** - Previously active, now inactive
- **Price-Sensitive One-Timers** - One-time buyers, high churn risk

**Why exclude other segments?**
- Premium Loyalist: Low churn risk, no intervention needed
- Rising Stars: Active and growing, already engaged

---


## 🔌 API Endpoints

### 1. Get High-Risk Customers

**Endpoint:** `GET /api/early-warning`

**Query Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Page number (pagination) |
| `limit` | integer | 20 | Results per page |
| `threshold` | integer | 50 | Minimum risk score to display |
| `segment` | string | null | Filter by segment name |

**Example Request:**

```bash
GET /api/early-warning?page=1&limit=20&threshold=60&segment=Sleeping%20Regulars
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
  "timestamp": "2025-12-14T10:30:00.000Z"
}
```


**Error Response:**

```json
{
  "status": "error",
  "message": "Gagal mengambil pelanggan berisiko tinggi",
  "error": "Timeout koneksi database"
}
```


### 2. Send Manual Intervention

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
  "timestamp": "2025-12-14T10:35:00.000Z"
}
```


**Error Response:**

```json
{
  "status": "error",
  "message": "customer_id dan email diperlukan"
}
```

---


## 🎨 Frontend Interface

### Early Warning Page Components

**Location:** `insight-frontend/src/components/early-warning/EarlyWarningPage.jsx`


#### 1. **Statistics Header**

Displays summary metrics:
- Total high-risk customers
- Average risk score
- Distribution by segment


#### 2. **Filter Controls**

- Risk threshold slider (0-120)
- Segment filter dropdown
- Results per page selector


#### 3. **Risk Table**

Columns:
- Customer Name
- Email
- Segment
- Recency (days)
- Frequency (count)
- Monetary (Rp)
- Risk Score (colored badge)
- Action (Send Email button)

**Risk Score Badge Colors:**
```javascript
const getRiskColor = (score) => {
  if (score >= 100) return 'bg-red-500';      // Kritis
  if (score >= 80) return 'bg-orange-500';    // Tinggi
  if (score >= 60) return 'bg-yellow-500';    // Menengah
  if (score >= 40) return 'bg-blue-500';      // Rendah
  return 'bg-gray-500';                       // Minimal
};
```


#### 4. **Pagination**

- Previous/Next buttons
- Page number display
- Total results count


### User Workflow

```

1. Open Early Warning page
  ↓
2. View high-risk customers sorted by risk_score DESC
  ↓
3. (Optional) Apply filters:
  - Adjust threshold slider
  - Select specific segment
  ↓
4. Review customer details:
  - Check recency (days since last purchase)
  - Check frequency (number of purchases)
  - Check monetary (total spend)
  ↓
5. Click "Send Email" for high-priority customers
  ↓
6. System:
  - Fetches customer data
  - Finds appropriate email template for segment
  - Logs intervention in database
  - Shows success notification
  ↓
7. (Future) Send actual email via SendGrid/Mailgun
```

---


## 💡 Intervention Strategies

### By Risk Level

#### 🔴 Critical Risk (100-120)

**Characteristics:**
- Inactive > 1 year
- One-time buyer
- Low total spend

**Strategy:**
- **Aggressive Win-back**
- High discount (20-30%)
- Urgent message ("We miss you!")
- Limited-time offer (7 days)
- Free shipping

**Email Template:**
```
Subjek: Kami Merindukanmu! Diskon Eksklusif 30% - Waktu Terbatas

Hai {customer_name},

Sudah lebih dari setahun sejak kami terakhir bertemu. Kami ingin kamu kembali!

Sebagai hadiah sambutan khusus, gunakan kode COMEBACK30 untuk diskon 30% pembelian berikutnya.

Penawaran berakhir dalam 7 hari. Jangan sampai terlewat!

[Tombol Belanja Sekarang]
```

#### 🟠 High Risk (80-99)

**Characteristics:**
- Inactive 6+ months
- 1-2 purchases
- Moderate spend

**Strategy:**
- **Re-engagement Campaign**
- Moderate discount (15-20%)
- Product recommendations
- Social proof (new products, bestsellers)

**Email Template:**
```
Subjek: Produk Baru yang Akan Kamu Sukai - Diskon 20% Di Dalam!

Hai {customer_name},

Kami telah menambahkan produk baru yang luar biasa sejak kunjungan terakhirmu!

Dapatkan diskon 20% untuk koleksi terbaru kami dengan kode WELCOME20.

Lihat apa yang baru →

[Tombol Jelajahi Produk]
```

#### 🟡 Medium Risk (60-79)

**Characteristics:**
- Inactive 3+ months
- 3-4 purchases
- Good purchase history

**Strategy:**
- **Gentle Reminder**
- Small discount (10-15%)
- Personal recommendations
- Loyalty points reminder

**Email Template:**
```
Subjek: Produk Favoritmu Kembali Tersedia!

Hai {customer_name},

Kabar baik! Produk yang kamu sukai kembali tersedia.

Plus, nikmati diskon 10% dengan kode STAR10.

Jangan lupa - kamu memiliki 500 poin loyalitas untuk ditukar!

[Tombol Belanja Favorit]
```


### Timing Recommendations

| Risk Level | Contact Frequency | Best Time |
|-----------|------------------|-----------|
| Critical | Bi-weekly | Weekend mornings |
| High | Monthly | Midweek afternoons |
| Medium | Quarterly | End of month |
| Low | Monitor only | - |

---


## 📊 Case Studies

### Case Study 1: Weekly Retention Campaign


**Goal:** Re-engage dormant customers

**Workflow:**
1. Open Early Warning System every Monday
2. Set threshold to 80+ (High & Critical risk)
3. Filter segment: "Sleeping Regulars"
4. Review top 20 customers
5. Send personal win-back emails
6. Track response rates (open, click, purchase)

**Expected Results:**
- Email open rate 10-15%
- Reactivation conversion 2-5%
- Average order value: Rp 8,000,000


### Case Study 2: One-Timer Activation


**Goal:** Convert one-time buyers to repeat customers

**Alur Kerja:**
1. Filter segmen: "Price-Sensitive One-Timers"
2. Set threshold ke 60+ (Menengah sampai Kritis)
3. Fokus pada recency < 180 hari (masih bisa dijangkau)
4. Kirim kampanye aktivasi dengan insentif
5. Tawarkan bundle deals atau program loyalitas

**Hasil yang Diharapkan:**
- Tingkat buka email 15-20%
- Konversi pembelian kedua 5-10%
- Pengurangan biaya akuisisi pelanggan


### Case Study 3: Seasonal Campaign Planning


**Goal:** Prepare target list for holiday promotions

**Alur Kerja:**
1. Ekspor pelanggan berisiko tinggi (threshold 70+)
2. Segmen berdasarkan nilai monetary (prioritas high-spenders)
3. Buat penawaran berjenjang:
   - Tier VIP: Diskon 30%
   - Tier Standar: Diskon 20%
   - Tier Baru: Diskon 15%
4. Jadwalkan email sebelum hari libur besar

---


## ⚙️ Configuration

### Adjusting Risk Threshold


**In Database View:**

```sql
-- Modifikasi definisi view untuk mengubah threshold
CREATE OR REPLACE VIEW customer_risk_scores AS
SELECT
  ...,
  CASE
    WHEN r.recency > 730 THEN 100  -- Diubah dari 365 ke 730
    WHEN r.recency > 365 THEN 80   -- Diubah dari 180 ke 365
    ...
  END + ...
```


**In Frontend:**

```javascript
// components/early-warning/EarlyWarningPage.jsx
const [threshold, setThreshold] = useState(50);  // Threshold default

// Sesuaikan default di UI
<input
  type="range"
  min="0"
  max="120"
  value={threshold}
  onChange={(e) => setThreshold(e.target.value)}
/>
```


### Adding New Risk Factors

**Example: Add monetary-based risk**

```sql
CREATE OR REPLACE VIEW customer_risk_scores AS
SELECT
  ...,
  CASE ... END +  -- recency_score
  CASE ... END +  -- frequency_score
  CASE            -- BARU: monetary_score
    WHEN r.monetary < 3000000 THEN 20
    WHEN r.monetary < 6000000 THEN 10
    ELSE 0
  END AS risk_score
```

---


## 🎯 Best Practices

### 1. Regular Monitoring

- ✅ Review dashboard Early Warning mingguan
- ✅ Set up laporan otomatis (ekspor CSV)
- ✅ Lacak tingkat keberhasilan intervensi
- ✅ Sesuaikan threshold berdasarkan hasil


### 2. Prioritization

Fokus pada:
- **Nilai Monetary Tinggi** - Pelanggan yang menghabiskan banyak di masa lalu
- **Ketidakaktifan Baru-baru Ini** - Tidur 3-6 bulan (masih bisa dijangkau)
- **Pembelian Berganda** - Sleeping Regulars (lebih mudah di-re-engage)


Avoid:
- Customers inactive > 2 years (low conversion)
- One-time buyers with low spend (low ROI)


### 3. Personalization

- Gunakan nama pelanggan di email
- Referensi pembelian terakhir atau produk favorit
- Sesuaikan penawaran dengan karakteristik segmen
- Uji berbagai subject line


### 4. Testing & Optimization

- **A/B Test:**
  - Subject line
  - Persentase diskon
  - Penempatan CTA
  - Waktu kirim

- **Lacak Metrik:**
  - Tingkat buka
  - Tingkat klik
  - Tingkat konversi
  - Tingkat unsubscribe


### 5. Multi-Channel Approach


Don't rely on email only:
- SMS for high-value customers
- Push notifications (if app available)
- Retargeting ads (Facebook, Google)
- WhatsApp messages (with consent)

---


## 📈 Success Metrics

### KPIs to Track

| Metrik | Formula | Target |
|--------|---------|--------|
| **Tingkat Win-back** | (Diaktifkan Kembali / Dihubungi) × 100 | 10-15% |
| **Tingkat Buka Email** | (Buka / Terkirim) × 100 | 20-25% |
| **Tingkat Klik** | (Klik / Buka) × 100 | 15-20% |
| **Tingkat Konversi** | (Pembelian / Dihubungi) × 100 | 3-5% |
| **Pendapatan yang Dipulihkan** | Sum(pembelian dari yang diaktifkan kembali) | Lacak tren |


### Reporting Dashboard (Future Improvement)

```
┌─────────────────────────────────────┐
│  Performa Early Warning             │
├─────────────────────────────────────┤
│  Pelanggan Berisiko: 1.245          │
│  Email Terkirim (30h): 567          │
│  Tingkat Win-back: 12.3% ↑          │
│  Pendapatan Dipulihkan: Rp 45 juta  │
└─────────────────────────────────────┘
```

---


## 🚀 Future Improvements

### Planned Features

1. **Kampanye Email Otomatis**
   - Jadwalkan kampanye berulang
   - Auto-trigger berdasarkan threshold risiko
   - Urutan kampanye drip

2. **Model Churn Prediktif**
   - Machine learning untuk prediksi probabilitas churn
   - Penilaian risiko yang lebih canggih
   - Integrasi dengan pola perilaku pembelian

3. **Integrasi Email**
   - Integrasi SendGrid/Mailgun
   - Pengiriman email aktual (bukan hanya logging)
   - Preview template email
   - Pelacakan pengiriman

4. **Analitik Kampanye**
   - Dashboard performa detail
   - Analisis cohort
   - Kalkulasi ROI per kampanye
   - Visualisasi customer journey

5. **Segmentasi Cerdas**
   - Pembuatan segmen dinamis
   - Aturan risiko kustom
   - Penilaian risiko multi-faktor

---


## 📞 Troubleshooting

### Issue: Tidak ada pelanggan yang muncul di Early Warning

**Possible Causes:**
1. RFM pipeline hasn't run
2. Threshold too high
3. No customers in target segment

**Solution:**
```sql
-- Periksa apakah rfm_features punya data
SELECT COUNT(*) FROM rfm_features
WHERE segment_name IN ('Sleeping Regulars', 'Price-Sensitive One-Timers');

-- Periksa distribusi skor risiko
SELECT risk_score, COUNT(*)
FROM customer_risk_scores
GROUP BY risk_score
ORDER BY risk_score DESC;
```

### Issue: Pengiriman email gagal

**Possible Causes:**
1. No active template for segment
2. Invalid customer ID
3. Database connection error

**Solution:**
```bash
# Periksa logs
tail -f /var/log/insight-backend.log

# Verifikasi template ada
curl http://localhost:4000/api/email/templates
```

---


**Status**: ✅ **Production Ready**
**Version**: 1.0.0
**Last Updated**: December 14, 2025

---


_Proactive retention is 5x more cost-effective than customer acquisition_
