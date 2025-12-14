# ⚠️ Sistem Early Warning - Pencegahan Churn

> Sistem retensi pelanggan proaktif untuk mengidentifikasi dan melibatkan pelanggan berisiko tinggi

**Versi**: 1.0.0
**Terakhir Diperbarui**: 14 Desember 2025
**Status**: ✅ Siap Produksi

---

## 📑 Daftar Isi

1. [Ringkasan](#ringkasan)
2. [Cara Kerja](#cara-kerja)
3. [Algoritma Penilaian Risiko](#algoritma-penilaian-risiko)
4. [View Database](#view-database)
5. [Endpoint API](#endpoint-api)
6. [Antarmuka Frontend](#antarmuka-frontend)
7. [Strategi Intervensi](#strategi-intervensi)
8. [Studi Kasus](#studi-kasus)
9. [Konfigurasi](#konfigurasi)
10. [Best Practices](#best-practices)

---

## 🎯 Ringkasan

Sistem Early Warning adalah fitur **pencegahan churn proaktif** yang mengidentifikasi pelanggan berisiko tinggi churn (berhenti berbelanja) dan memungkinkan tim marketing untuk melakukan intervensi tepat waktu.

### Fitur Utama

- ✅ **Deteksi Risiko Otomatis** - Kalkulasi real-time dari skor risiko pelanggan
- ✅ **Segmen yang Ditargetkan** - Fokus pada "Sleeping Regulars" dan "Price-Sensitive One-Timers"
- ✅ **Intervensi Manual** - Kirim email langsung ke pelanggan berisiko
- ✅ **Dukungan Paginasi** - Penanganan efisien untuk daftar pelanggan besar
- ✅ **Filter per Segmen** - Lihat risiko per segmen pelanggan
- ✅ **Kustomisasi Threshold** - Sesuaikan threshold risiko sesuai strategi

### Nilai Bisnis

| Metrik | Dampak |
|--------|--------|
| **Pengurangan Churn** | Potensi penurunan 15-25% |
| **Customer Lifetime Value** | Peningkatan 20-30% melalui retensi |
| **Tingkat Win-back** | 10-20% dari pelanggan tidur |
| **ROI** | Rp 5 kembali untuk setiap Rp 1 yang dihabiskan untuk retensi |

---

## ⚙️ Cara Kerja

### Arsitektur Sistem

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

### Alur Data

1. **Pipeline RFM** berjalan (mingguan/bulanan) → Update tabel `rfm_features`
2. **View Database** (`customer_risk_scores`) auto-kalkulasi skor risiko
3. **Backend API** query view dengan filter (threshold, segmen, paginasi)
4. **Frontend** menampilkan pelanggan berisiko tinggi dalam tabel yang dapat diurutkan
5. **Aksi User** klik "Kirim Email" → Memicu email intervensi

---

## 🧮 Algoritma Penilaian Risiko

### Formula

Skor risiko dikalkulasi berdasarkan **Recency** dan **Frequency**:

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

### Range Skor Risiko

| Skor | Level | Deskripsi | Aksi yang Diperlukan |
|-------|-------|-------------|----------------|
| **100-120** | 🔴 Kritis | Tidak aktif > 1 tahun, pembeli satu kali | Kampanye win-back mendesak |
| **80-99** | 🟠 Tinggi | Tidak aktif 6+ bulan | Re-engagement agresif |
| **60-79** | 🟡 Menengah | Tidak aktif 3+ bulan | Pengingat lembut |
| **40-59** | 🟢 Rendah | Tidak aktif 1+ bulan | Monitor ketat |
| **< 40** | ⚪ Minimal | Pelanggan aktif | Tidak perlu aksi |

### Contoh Kalkulasi

**Pelanggan A:**
```
Recency: 250 hari (6-12 bulan)
Frequency: 1 pembelian
→ recency_score = 80
→ frequency_score = 20
→ risk_score = 100 (Kritis)
```

**Pelanggan B:**
```
Recency: 95 hari (3 bulan)
Frequency: 4 pembelian
→ recency_score = 60
→ frequency_score = 0
→ risk_score = 60 (Menengah)
```

**Pelanggan C:**
```
Recency: 25 hari (aktif)
Frequency: 2 pembelian
→ recency_score = 20
→ frequency_score = 10
→ risk_score = 30 (Minimal)
```

---

## 🗄️ View Database

### Definisi View

Sistem Early Warning menggunakan **PostgreSQL View** untuk kalkulasi risiko real-time:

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

### Mengapa Menggunakan View?

- ✅ **Kalkulasi Real-time** - Tidak perlu menyimpan skor risiko secara terpisah
- ✅ **Selalu Up-to-date** - Otomatis mencerminkan data RFM terbaru
- ✅ **Tidak Ada Storage Tambahan** - Dihitung on-the-fly
- ✅ **Mudah Dimodifikasi** - Ubah formula tanpa migrasi
- ✅ **Optimasi Query** - PostgreSQL dapat mengoptimasi query view

### Segmen yang Ditargetkan

Hanya mencakup pelanggan dari:
- **Sleeping Regulars** - Sebelumnya aktif, sekarang tidak aktif
- **Price-Sensitive One-Timers** - Pembeli satu kali, risiko churn tinggi

**Mengapa mengecualikan segmen lain?**
- Premium Loyalist: Risiko churn rendah, tidak perlu intervensi
- Rising Stars: Aktif dan berkembang, sudah terlibat

---

## 🔌 Endpoint API

### 1. Dapatkan Pelanggan Berisiko Tinggi

**Endpoint:** `GET /api/early-warning`

**Query Parameters:**

| Parameter | Tipe | Default | Deskripsi |
|-----------|------|---------|-------------|
| `page` | integer | 1 | Nomor halaman (paginasi) |
| `limit` | integer | 20 | Hasil per halaman |
| `threshold` | integer | 50 | Skor risiko minimum untuk ditampilkan |
| `segment` | string | null | Filter berdasarkan nama segmen |

**Contoh Request:**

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

**Response Error:**

```json
{
  "status": "error",
  "message": "Gagal mengambil pelanggan berisiko tinggi",
  "error": "Timeout koneksi database"
}
```

### 2. Kirim Intervensi Manual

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

**Response Error:**

```json
{
  "status": "error",
  "message": "customer_id dan email diperlukan"
}
```

---

## 🎨 Antarmuka Frontend

### Komponen Halaman Early Warning

**Lokasi:** `insight-frontend/src/components/early-warning/EarlyWarningPage.jsx`

#### 1. **Header Statistik**

Menampilkan metrik ringkasan:
- Total pelanggan berisiko
- Skor risiko rata-rata
- Distribusi per segmen

#### 2. **Kontrol Filter**

- Slider threshold risiko (0-120)
- Dropdown filter segmen
- Selektor hasil per halaman

#### 3. **Tabel Risiko**

Kolom:
- Nama Pelanggan
- Email
- Segmen
- Recency (hari)
- Frequency (jumlah)
- Monetary (Rp)
- Skor Risiko (badge dengan warna)
- Aksi (tombol Kirim Email)

**Warna Badge Skor Risiko:**
```javascript
const getRiskColor = (score) => {
  if (score >= 100) return 'bg-red-500';      // Kritis
  if (score >= 80) return 'bg-orange-500';    // Tinggi
  if (score >= 60) return 'bg-yellow-500';    // Menengah
  if (score >= 40) return 'bg-blue-500';      // Rendah
  return 'bg-gray-500';                       // Minimal
};
```

#### 4. **Paginasi**

- Tombol Previous/Next
- Tampilan nomor halaman
- Jumlah total hasil

### Alur Kerja Pengguna

```
1. Buka halaman Early Warning
   ↓
2. Lihat pelanggan berisiko diurutkan berdasarkan risk_score DESC
   ↓
3. (Opsional) Terapkan filter:
   - Sesuaikan slider threshold
   - Pilih segmen spesifik
   ↓
4. Review detail pelanggan:
   - Cek recency (hari sejak pembelian terakhir)
   - Cek frequency (jumlah pembelian)
   - Cek monetary (total pengeluaran)
   ↓
5. Klik "Kirim Email" untuk pelanggan prioritas tinggi
   ↓
6. Sistem:
   - Mengambil data pelanggan
   - Menemukan template email yang sesuai untuk segmen
   - Log intervensi di database
   - Tampilkan notifikasi sukses
   ↓
7. (Masa Depan) Kirim email aktual via SendGrid/Mailgun
```

---

## 💡 Strategi Intervensi

### Berdasarkan Level Risiko

#### 🔴 Risiko Kritis (100-120)

**Karakteristik:**
- Tidak aktif > 1 tahun
- Pembeli satu kali
- Total pengeluaran rendah

**Strategi:**
- **Win-back Agresif**
- Diskon tinggi (20-30%)
- Pesan mendesak ("Kami merindukanmu!")
- Penawaran terbatas (7 hari)
- Gratis ongkir

**Template Email:**
```
Subjek: Kami Merindukanmu! Diskon Eksklusif 30% - Waktu Terbatas

Hai {customer_name},

Sudah lebih dari setahun sejak kami terakhir bertemu. Kami ingin kamu kembali!

Sebagai hadiah sambutan khusus, gunakan kode COMEBACK30 untuk diskon 30% pembelian berikutnya.

Penawaran berakhir dalam 7 hari. Jangan sampai terlewat!

[Tombol Belanja Sekarang]
```

#### 🟠 Risiko Tinggi (80-99)

**Karakteristik:**
- Tidak aktif 6+ bulan
- 1-2 pembelian
- Pengeluaran moderat

**Strategi:**
- **Kampanye Re-engagement**
- Diskon moderat (15-20%)
- Rekomendasi produk
- Bukti sosial (produk baru, bestseller)

**Template Email:**
```
Subjek: Produk Baru yang Akan Kamu Sukai - Diskon 20% Di Dalam!

Hai {customer_name},

Kami telah menambahkan produk baru yang luar biasa sejak kunjungan terakhirmu!

Dapatkan diskon 20% untuk koleksi terbaru kami dengan kode WELCOME20.

Lihat apa yang baru →

[Tombol Jelajahi Produk]
```

#### 🟡 Risiko Menengah (60-79)

**Karakteristik:**
- Tidak aktif 3+ bulan
- 3-4 pembelian
- Riwayat pembelian bagus

**Strategi:**
- **Pengingat Lembut**
- Diskon kecil (10-15%)
- Rekomendasi personal
- Pengingat poin loyalitas

**Template Email:**
```
Subjek: Produk Favoritmu Kembali Tersedia!

Hai {customer_name},

Kabar baik! Produk yang kamu sukai kembali tersedia.

Plus, nikmati diskon 10% dengan kode STAR10.

Jangan lupa - kamu memiliki 500 poin loyalitas untuk ditukar!

[Tombol Belanja Favorit]
```

### Rekomendasi Waktu

| Level Risiko | Frekuensi Kontak | Waktu Terbaik |
|-----------|------------------|-----------|
| Kritis | Dua mingguan | Akhir pekan pagi |
| Tinggi | Bulanan | Pertengahan minggu sore |
| Menengah | Kuartalan | Akhir bulan |
| Rendah | Monitor saja | - |

---

## 📊 Studi Kasus

### Studi Kasus 1: Kampanye Retensi Mingguan

**Tujuan:** Re-engage pelanggan tidur

**Alur Kerja:**
1. Buka Sistem Early Warning setiap Senin
2. Set threshold ke 80+ (risiko Tinggi & Kritis)
3. Filter segmen: "Sleeping Regulars"
4. Review 20 pelanggan teratas
5. Kirim email win-back personal
6. Lacak tingkat respons (buka, klik, pembelian)

**Hasil yang Diharapkan:**
- Tingkat buka email 10-15%
- Konversi kembali aktif 2-5%
- Nilai pesanan rata-rata: Rp 8.000.000

### Studi Kasus 2: Aktivasi One-Timer

**Tujuan:** Konversi pembeli satu kali menjadi pelanggan berulang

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

### Studi Kasus 3: Perencanaan Kampanye Musiman

**Tujuan:** Siapkan daftar target untuk promosi liburan

**Alur Kerja:**
1. Ekspor pelanggan berisiko tinggi (threshold 70+)
2. Segmen berdasarkan nilai monetary (prioritas high-spenders)
3. Buat penawaran berjenjang:
   - Tier VIP: Diskon 30%
   - Tier Standar: Diskon 20%
   - Tier Baru: Diskon 15%
4. Jadwalkan email sebelum hari libur besar

---

## ⚙️ Konfigurasi

### Menyesuaikan Threshold Risiko

**Di View Database:**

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

**Di Frontend:**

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

### Menambahkan Faktor Risiko Baru

**Contoh: Tambahkan risiko berbasis monetary**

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

### 1. Monitoring Reguler

- ✅ Review dashboard Early Warning mingguan
- ✅ Set up laporan otomatis (ekspor CSV)
- ✅ Lacak tingkat keberhasilan intervensi
- ✅ Sesuaikan threshold berdasarkan hasil

### 2. Prioritisasi

Fokus pada:
- **Nilai Monetary Tinggi** - Pelanggan yang menghabiskan banyak di masa lalu
- **Ketidakaktifan Baru-baru Ini** - Tidur 3-6 bulan (masih bisa dijangkau)
- **Pembelian Berganda** - Sleeping Regulars (lebih mudah di-re-engage)

Hindari:
- Pelanggan tidak aktif > 2 tahun (konversi rendah)
- Pembeli satu kali dengan pengeluaran rendah (ROI rendah)

### 3. Personalisasi

- Gunakan nama pelanggan di email
- Referensi pembelian terakhir atau produk favorit
- Sesuaikan penawaran dengan karakteristik segmen
- Uji berbagai subject line

### 4. Testing & Optimasi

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

### 5. Pendekatan Multi-Channel

Jangan hanya bergantung pada email:
- SMS untuk pelanggan bernilai tinggi
- Notifikasi push (jika ada aplikasi)
- Iklan retargeting (Facebook, Google)
- Pesan WhatsApp (dengan persetujuan)

---

## 📈 Metrik Sukses

### KPI untuk Dilacak

| Metrik | Formula | Target |
|--------|---------|--------|
| **Tingkat Win-back** | (Diaktifkan Kembali / Dihubungi) × 100 | 10-15% |
| **Tingkat Buka Email** | (Buka / Terkirim) × 100 | 20-25% |
| **Tingkat Klik** | (Klik / Buka) × 100 | 15-20% |
| **Tingkat Konversi** | (Pembelian / Dihubungi) × 100 | 3-5% |
| **Pendapatan yang Dipulihkan** | Sum(pembelian dari yang diaktifkan kembali) | Lacak tren |

### Dashboard Pelaporan (Peningkatan Masa Depan)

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

## 🚀 Peningkatan Masa Depan

### Fitur yang Direncanakan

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

**Penyebab yang Mungkin:**
1. Pipeline RFM belum berjalan
2. Threshold terlalu tinggi
3. Tidak ada pelanggan di segmen target

**Solusi:**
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

**Penyebab yang Mungkin:**
1. Tidak ada template aktif untuk segmen
2. Customer ID tidak valid
3. Error koneksi database

**Solusi:**
```bash
# Periksa logs
tail -f /var/log/insight-backend.log

# Verifikasi template ada
curl http://localhost:4000/api/email/templates
```

---

**Status**: ✅ **Siap Produksi**
**Versi**: 1.0.0
**Terakhir Diperbarui**: 14 Desember 2025

---

_Retensi proaktif 5x lebih cost-effective daripada akuisisi pelanggan_
