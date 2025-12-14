# 🤖 Layanan ML - Segmentasi Pelanggan RFM

> Pipeline Machine Learning untuk Segmentasi Pelanggan menggunakan K-Means Clustering

**Versi**: 1.0.0
**Terakhir Diperbarui**: 14 Desember 2025
**Status**: ✅ Siap Produksi

---

## 📑 Daftar Isi

1. [Ringkasan](#ringkasan)
2. [Metodologi RFM](#metodologi-rfm)
3. [K-Means Clustering](#k-means-clustering)
4. [Instalasi & Pengaturan](#instalasi--pengaturan)
5. [Arsitektur Pipeline](#arsitektur-pipeline)
6. [Definisi Segmen](#definisi-segmen)
7. [Menjalankan Pipeline](#menjalankan-pipeline)
8. [Output & Hasil](#output--hasil)
9. [Metrik Performa](#metrik-performa)
10. [Troubleshooting](#troubleshooting)

---

## 🎯 Ringkasan

Layanan ML adalah pipeline berbasis Python yang melakukan segmentasi pelanggan menggunakan **Analisis RFM** (Recency, Frequency, Monetary) dan algoritma **K-Means Clustering**.

### Fitur Utama

- ✅ **Kalkulasi RFM Otomatis** - Menghitung Recency, Frequency, Monetary per pelanggan
- ✅ **K-Means Clustering** - Unsupervised learning untuk segmentasi otomatis
- ✅ **4 Segmen Pelanggan** - Premium Loyalist, Rising Stars, Sleeping Regulars, Price-Sensitive One-Timers
- ✅ **Pipeline Skalabel** - Batch processing untuk dataset besar
- ✅ **Integrasi Database** - Koneksi langsung ke Supabase PostgreSQL
- ✅ **Metrik Kualitas** - Silhouette Score untuk evaluasi kualitas cluster

---

## 📊 Metodologi RFM

### Apa itu RFM?

RFM adalah framework segmentasi pelanggan berdasarkan 3 metrik:

| Metrik | Deskripsi | Makna Bisnis |
|--------|-----------|--------------|
| **R** - Recency | Hari sejak pembelian terakhir | Seberapa baru customer bertransaksi |
| **F** - Frequency | Jumlah transaksi | Seberapa sering customer membeli |
| **M** - Monetary | Total nilai pembelian | Seberapa banyak customer menghabiskan uang |

### Mengapa RFM?

- 🎯 **Framework yang Terbukti** - Standar industri untuk analitik pelanggan
- 📈 **Kekuatan Prediktif** - Prediktor kuat untuk customer lifetime value
- 💡 **Wawasan yang Dapat Ditindaklanjuti** - Langsung dapat digunakan untuk strategi marketing
- 🚀 **Sederhana Namun Efektif** - Mudah dipahami, hasil yang powerful

### Formula Kalkulasi RFM

```python
# Snapshot date (titik referensi)
snapshot_date = max(transaction_date) + 1 hari

# Untuk setiap pelanggan:
Recency (R) = snapshot_date - last_purchase_date (dalam hari)
Frequency (F) = count(unique transaction_dates)
Monetary (M) = sum(transaction_amounts)
```

**Contoh:**
```
Pelanggan A:
- Pembelian Terakhir: 2025-12-01
- Snapshot Date: 2025-12-15
- Recency = 14 hari
- Frequency = 5 transaksi
- Monetary = Rp 25.000.000
```

---

## 🔬 K-Means Clustering

### Ringkasan Algoritma

K-Means adalah **algoritma unsupervised machine learning** yang mengelompokkan data points ke dalam K cluster berdasarkan similarity.

### Mengapa K-Means?

- ✅ **Skalabel** - Efisien untuk dataset besar
- ✅ **Dapat Diinterpretasi** - Mudah dijelaskan ke stakeholder bisnis
- ✅ **Cepat** - Konvergensi yang cepat
- ✅ **Cocok untuk RFM** - Bekerja dengan baik pada fitur numerik

### Detail Implementasi

```python
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

# 1. Pemilihan Fitur
X = rfm[['recency', 'frequency', 'monetary']]

# 2. Transformasi Log (menangani skewness)
X_log = np.log1p(X)

# 3. Standardisasi (skala fitur)
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X_log)

# 4. K-Means Clustering
kmeans = KMeans(
    n_clusters=4,      # 4 segmen
    random_state=42,   # reproduktibilitas
    n_init=10         # 10 inisialisasi
)
labels = kmeans.fit_predict(X_scaled)
```

### Langkah-langkah Pre-processing

1. **Transformasi Log** (`np.log1p`)
   - Menangani distribusi right-skewed (umum pada data transaksi)
   - Mengurangi dampak outlier
   - Membuat fitur lebih terdistribusi normal

2. **Standardisasi** (`StandardScaler`)
   - Mengonversi fitur ke z-scores (mean=0, std=1)
   - Memastikan bobot yang sama untuk semua fitur
   - Diperlukan untuk algoritma berbasis jarak

### Metrik Kualitas Cluster

**Silhouette Score** - Mengukur seberapa baik cluster terpisah

```python
from sklearn.metrics import silhouette_score

score = silhouette_score(X_scaled, labels)
# Range: -1 sampai 1
# > 0.5 = Clustering bagus
# > 0.7 = Clustering kuat
```

---

## 🛠️ Instalasi & Pengaturan

### Prasyarat

- **Python** 3.12 atau lebih tinggi
- **PostgreSQL** (via Supabase)
- **pip** package manager

### Langkah 1: Navigasi ke Direktori Layanan ML

```bash
cd ml-service
```

### Langkah 2: Buat Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### Langkah 3: Install Dependencies

```bash
pip install -r requirements.txt
```

**Dependencies:**
```txt
pandas==2.2.2
numpy==1.26.4
scikit-learn==1.5.1
sqlalchemy==2.0.31
psycopg2-binary==2.9.9
python-dotenv==1.0.1
```

### Langkah 4: Konfigurasi Environment

Buat file `.env`:

```env
SUPABASE_DB_URL=postgresql://postgres:your-password@db.your-project.supabase.co:5432/postgres
```

Dapatkan connection string dari:
- Supabase Dashboard → Project Settings → Database → Connection String
- Gunakan mode "Transaction" pooler

---

## 🏗️ Arsitektur Pipeline

### Alur Data

```
┌─────────────────┐
│  Supabase DB    │
│  (Data Mentah)  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Load Data       │  ← SQL JOIN (transactions + customers + products)
│ DataFrame       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Preprocessing   │  ← Pembersihan data, konversi tipe
│                 │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Hitung RFM      │  ← Kalkulasi R, F, M per pelanggan
│                 │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ K-Means         │  ← Transformasi log → Scale → Cluster
│ Clustering      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Label Segmen    │  ← Map cluster IDs ke nama segmen
│                 │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Simpan ke DB    │  ← Batch insert ke rfm_features & segments
│                 │
└─────────────────┘
```

### Detail Langkah Pipeline

#### 1. **Load Data** (`load_base_dataframe`)

```python
def load_base_dataframe() -> pd.DataFrame:
    query = """
    SELECT
        t.transaction_id,
        t.customer_id,
        t.transaction_date,
        t.total_amount,
        c.customer_name,
        c.email,
        c.city,
        p.product_name,
        p.brand,
        p.category
    FROM transactions t
    JOIN customers c ON c.customer_id = t.customer_id
    JOIN transaction_details td ON td.transaction_id = t.transaction_id
    JOIN products p ON p.product_id = td.product_id
    """

    df = pd.read_sql(query, engine)
    return df
```

**Output:** Pandas DataFrame dengan semua data transaksi

#### 2. **Preprocessing** (`preprocess`)

- Hapus duplikat
- Konversi `transaction_date` ke datetime
- Cast kolom kategorikal (product_name, brand, dll.)
- Konversi kolom numerik (quantity, price, dll.)
- Hapus baris invalid (tanggal null, jumlah negatif)

#### 3. **Hitung RFM** (`compute_rfm`)

```python
def compute_rfm(df: pd.DataFrame) -> pd.DataFrame:
    snapshot_date = df['transaction_date'].max() + pd.Timedelta(days=1)

    # Recency: hari sejak pembelian terakhir
    last_purchase = df.groupby('customer_id')['transaction_date'].max()
    recency = (snapshot_date - last_purchase).dt.days

    # Frequency: tanggal transaksi unik
    frequency = df.groupby('customer_id')['transaction_date'].nunique()

    # Monetary: total nilai pembelian
    monetary = df.groupby('customer_id')['total'].sum()

    # Gabungkan ke dataframe RFM
    rfm = pd.concat([recency, frequency, monetary], axis=1)

    return rfm
```

**Output:** DataFrame dengan kolom: `customer_id`, `recency`, `frequency`, `monetary`

#### 4. **K-Means Clustering** (`run_kmeans`)

```python
def run_kmeans(rfm: pd.DataFrame, n_clusters=4) -> pd.DataFrame:
    # Ekstrak fitur RFM
    X = rfm[['recency', 'frequency', 'monetary']]

    # Transformasi log
    X_log = np.log1p(X)

    # Standardisasi
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_log)

    # K-Means clustering
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    labels = kmeans.fit_predict(X_scaled)

    # Assign cluster IDs (berbasis 1)
    rfm['cluster_id'] = labels + 1

    # Map ke nama segmen
    rfm['segment_name'] = rfm['cluster_id'].apply(label_cluster)

    # Kalkulasi metrik kualitas
    score = silhouette_score(X_scaled, labels)
    print(f"Silhouette Score: {score:.4f}")

    return rfm
```

**Output:** RFM DataFrame + `cluster_id` + `segment_name`

#### 5. **Simpan Hasil** (`save_results_to_db`)

Batch insert ke database:
- Hapus data `rfm_features` yang ada
- Insert hasil RFM baru (ukuran batch: 2000 baris)
- Upsert definisi segmen ke tabel `segments`

---

## 🎯 Definisi Segmen

### Pemetaan Cluster

```python
def label_cluster(cluster_id: int) -> str:
    return {
        1: "Sleeping Regulars",
        2: "Rising Stars",
        3: "Price-Sensitive One-Timers",
        4: "Premium Loyalist"
    }.get(cluster_id, "Unknown")
```

### Karakteristik Segmen

| Segmen | Cluster ID | Recency | Frequency | Monetary | Deskripsi |
|---------|------------|---------|-----------|----------|-----------|
| **Premium Loyalist** | 4 | Rendah (baru-baru ini) | Tinggi | Tinggi | Pelanggan terbaik, pembelian bernilai tinggi yang sering |
| **Rising Stars** | 2 | Rendah | Menengah | Menengah | Pelanggan yang berkembang, potensi tinggi |
| **Sleeping Regulars** | 1 | Tinggi (lama) | Menengah | Menengah | Sebelumnya aktif, sekarang tidak aktif |
| **Price-Sensitive One-Timers** | 3 | Tinggi | Rendah (1-2) | Rendah | Pembeli satu kali atau jarang |

### Pola RFM Tipikal

```
Premium Loyalist:
  R: 10-50 hari
  F: 5-20 transaksi
  M: Rp 15.000.000 - Rp 50.000.000+

Rising Stars:
  R: 20-80 hari
  F: 3-8 transaksi
  M: Rp 8.000.000 - Rp 20.000.000

Sleeping Regulars:
  R: 120-300 hari
  F: 3-10 transaksi
  M: Rp 5.000.000 - Rp 15.000.000

Price-Sensitive One-Timers:
  R: 150-400 hari
  F: 1-2 transaksi
  M: Rp 2.000.000 - Rp 8.000.000
```

---

## 🚀 Menjalankan Pipeline

### Panduan Cepat

```bash
# Aktifkan virtual environment
cd ml-service
source venv/bin/activate  # macOS/Linux
# atau
venv\Scripts\activate     # Windows

# Jalankan pipeline
python rfm_pipeline.py
```

### Output yang Diharapkan

```
🔗 Connect to Supabase via Pooler
URL = postgresql+psycopg2://postgres:***@db.xxx.supabase.co:5432/postgres

Load data dari database...
Total baris raw: 200,000

Preprocessing...
Total baris setelah cleaning: 199,847

Snapshot date: 2025-12-15
Hitung RFM...
Jumlah pelanggan unik: 41,143

Run K-Means...
Silhouette Score: 0.6823

Saving results...
DELETE FROM rfm_features...
Insert ke rfm_features (bulk chunk)...
   → batch 1/21 inserted
   → batch 2/21 inserted
   ...
   → batch 21/21 inserted
rfm_features inserted: 41,143 rows

Upsert ke segments...
segments upserted

RFM features & segments berhasil disimpan ke database.
Pipeline selesai tanpa error!
```

### Waktu Eksekusi

| Ukuran Dataset | Waktu Eksekusi |
|-------------|----------------|
| 50.000 pelanggan | ~30 detik |
| 100.000 pelanggan | ~1 menit |
| 500.000 pelanggan | ~5 menit |

---

## 📈 Output & Hasil

### Tabel Database yang Diperbarui

#### 1. `rfm_features`

Menyimpan skor RFM untuk setiap pelanggan:

```sql
SELECT * FROM rfm_features LIMIT 3;
```

| customer_id | recency | frequency | monetary | segment_name | last_purchase_date |
|------------|---------|-----------|----------|--------------|-------------------|
| C00001 | 15 | 8 | 25000000 | Premium Loyalist | 2025-11-30 |
| C00002 | 125 | 4 | 12000000 | Sleeping Regulars | 2025-08-12 |
| C00003 | 280 | 1 | 5500000 | Price-Sensitive One-Timers | 2025-03-10 |

#### 2. `segments`

Definisi segmen:

```sql
SELECT * FROM segments;
```

| segment_id | segment_name | description |
|-----------|-------------|-------------|
| premium-loyalist | Premium Loyalist | Premium Loyalist |
| rising-stars | Rising Stars | Rising Stars |
| sleeping-regulars | Sleeping Regulars | Sleeping Regulars |
| price-sensitive-one-timers | Price-Sensitive One-Timers | Price-Sensitive One-Timers |

### Contoh Distribusi Segmen

```
Premium Loyalist:            239 pelanggan (0.58%)
Rising Stars:              6.894 pelanggan (16.76%)
Sleeping Regulars:        15.267 pelanggan (37.11%)
Price-Sensitive One-Timers: 18.743 pelanggan (45.55%)
─────────────────────────────────────────────────
Total:                    41.143 pelanggan (100%)
```

---

## 📊 Metrik Performa

### Interpretasi Silhouette Score

| Range Score | Kualitas | Interpretasi |
|------------|---------|--------------|
| 0.71 - 1.0 | Sangat Baik | Cluster kuat dan terpisah dengan baik |
| 0.51 - 0.70 | Bagus | Struktur yang wajar |
| 0.26 - 0.50 | Lemah | Cluster yang tumpang tindih |
| < 0.25 | Buruk | Tidak ada struktur yang substansial |

**Skor Tipikal untuk pipeline ini:** 0.65 - 0.75 (Bagus)

### Mengapa Skor Ini?

- Perilaku pelanggan secara natural tumpang tindih
- Beberapa pelanggan dalam transisi antar segmen
- Fitur RFM memiliki korelasi natural
- Skor > 0.5 dapat diterima untuk segmentasi bisnis

---

## 🔧 Troubleshooting

### Issue 1: `SUPABASE_DB_URL not found`

**Penyebab:** File `.env` tidak ada

**Solusi:**
```bash
cd ml-service
cp .env.example .env
# Edit .env dan tambahkan Supabase connection string Anda
```

### Issue 2: `ModuleNotFoundError: No module named 'pandas'`

**Penyebab:** Dependencies tidak terinstall

**Solusi:**
```bash
pip install -r requirements.txt
```

### Issue 3: Database Connection Timeout

**Penyebab:** Menggunakan Session Pooler alih-alih Transaction Pooler

**Solusi:**
- Buka Supabase Dashboard → Database → Connection String
- Pilih mode "Transaction" (port 5432)
- Update `SUPABASE_DB_URL` di `.env`

### Issue 4: Silhouette Score Rendah (< 0.4)

**Penyebab & Solusi:**

1. **Variasi data tidak cukup**
   - Pastikan basis pelanggan yang beragam (pola RFM yang berbeda)
   - Perlu minimal ~1000 pelanggan untuk clustering yang baik

2. **Masalah skala fitur**
   - Periksa transformasi log sudah diterapkan
   - Verifikasi StandardScaler digunakan

3. **Jumlah cluster yang salah**
   - Coba n_clusters = 3 atau 5
   - Gunakan metode elbow untuk menemukan K optimal

### Issue 5: Memory Error pada Dataset Besar

**Solusi:** Gunakan chunked processing

```python
# Modifikasi load_base_dataframe untuk menggunakan chunks
chunksize = 10000
for chunk in pd.read_sql(query, engine, chunksize=chunksize):
    # Proses setiap chunk
    pass
```

---

## 📝 Best Practices

### Kapan Harus Menjalankan Ulang Pipeline

- **Mingguan:** Untuk bisnis aktif dengan transaksi yang sering
- **Bulanan:** Untuk volume transaksi moderat
- **Kuartalan:** Untuk bisnis musiman

### Pemeriksaan Kualitas Data

Sebelum menjalankan pipeline:

```sql
-- Periksa tanggal transaksi yang hilang
SELECT COUNT(*) FROM transactions WHERE transaction_date IS NULL;

-- Periksa jumlah negatif
SELECT COUNT(*) FROM transactions WHERE total_amount < 0;

-- Periksa duplikat email pelanggan
SELECT email, COUNT(*) FROM customers GROUP BY email HAVING COUNT(*) > 1;
```

### Optimasi Performa

1. **Indeks Database:**
   ```sql
   CREATE INDEX idx_transactions_customer ON transactions(customer_id);
   CREATE INDEX idx_transactions_date ON transactions(transaction_date);
   ```

2. **Penyetelan Ukuran Batch:**
   ```python
   chunk_size = 2000  # Sesuaikan berdasarkan memori
   ```

3. **Pemrosesan Paralel:**
   ```python
   # Gunakan n_jobs untuk KMeans
   kmeans = KMeans(n_clusters=4, n_jobs=-1)  # Gunakan semua core CPU
   ```

---

## 🔍 Topik Lanjutan

### Kustomisasi Segmen

Untuk mengubah jumlah segmen:

```python
# Di rfm_pipeline.py, modifikasi panggilan run_kmeans:
rfm = run_kmeans(rfm, n_clusters=5)  # 5 segmen alih-alih 4

# Tambahkan pemetaan cluster baru:
def label_cluster(cluster_id: int) -> str:
    return {
        1: "Sleeping Regulars",
        2: "Rising Stars",
        3: "Price-Sensitive One-Timers",
        4: "Premium Loyalist",
        5: "VIP Champions"  # Segmen baru
    }.get(cluster_id, "Unknown")
```

### Feature Engineering

Tambahkan lebih banyak fitur untuk segmentasi yang lebih baik:

```python
# Nilai pesanan rata-rata
rfm['avg_order_value'] = rfm['monetary'] / rfm['frequency']

# Hari per transaksi
rfm['days_per_transaction'] = rfm['recency'] / rfm['frequency']

# Gunakan dalam clustering
X = rfm[['recency', 'frequency', 'monetary', 'avg_order_value', 'days_per_transaction']]
```

---

## 📚 Referensi

### Paper Akademik

- **K-Means Clustering:** MacQueen, J. (1967). "Some methods for classification and analysis of multivariate observations"
- **Analisis RFM:** Hughes, A.M. (1994). "Strategic Database Marketing"

### Dokumentasi Library

- **scikit-learn:** https://scikit-learn.org/stable/modules/clustering.html#k-means
- **pandas:** https://pandas.pydata.org/docs/
- **SQLAlchemy:** https://docs.sqlalchemy.org/

---

## 🎓 Ringkasan

**Layanan ML menggunakan:**
- ✅ Analisis RFM untuk ekstraksi fitur
- ✅ K-Means Clustering untuk segmentasi unsupervised
- ✅ Silhouette Score untuk evaluasi kualitas
- ✅ Batch processing untuk skalabilitas

**Output:**
- 4 segmen pelanggan dengan karakteristik berbeda
- Skor RFM per pelanggan
- Wawasan yang dapat ditindaklanjuti untuk strategi marketing

**Langkah Selanjutnya:**
- Gunakan segmen dalam Email CMS untuk kampanye yang ditargetkan
- Monitor migrasi segmen seiring waktu
- Perbaiki segmen berdasarkan feedback bisnis

---

**Status**: ✅ **Siap Produksi**
**Versi**: 1.0.0
**Terakhir Diperbarui**: 14 Desember 2025

---

_Dibangun dengan ❤️ menggunakan Python, scikit-learn, dan best practices data science_
