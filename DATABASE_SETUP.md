# Database Setup Guide

## Supabase Database Schema

Database iNsight membutuhkan beberapa tabel untuk RFM segmentation analysis.

### Tables yang diperlukan:

1. **customers** - Master data pelanggan
2. **transactions** - History transaksi pelanggan
3. **rfm_features** - RFM metrics yang sudah dihitung
4. **segments** - Definisi segmen RFM

## Setup Langkah-langkah:

### 1. Jalankan Migration di Supabase SQL Editor

1. Login ke [Supabase Dashboard](https://app.supabase.com)
2. Pilih project iNsight: `ttbjydvocmzubofowitg`
3. Go to **SQL Editor** → Click **New Query**
4. Copy-paste isi file `migration_create_rfm_tables.sql`
5. Click **Run**

### 2. Verifikasi Tables Sudah Dibuat

Setelah migration berhasil, verify dengan:

```bash
# Di SQL Editor, jalankan query:
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public';
```

Harus ada tabel:

- ✓ customers
- ✓ transactions
- ✓ rfm_features
- ✓ segments

### 3. Insert Sample Data (Optional)

Jika ingin test dengan sample data:

```sql
-- Insert sample customers
INSERT INTO customers (customer_id, name, email, city, age) VALUES
  ('CUST001', 'Budi Santoso', 'budi@email.com', 'Jakarta', 35),
  ('CUST002', 'Siti Nurhaliza', 'siti@email.com', 'Bandung', 28),
  ('CUST003', 'Rudi Hartono', 'rudi@email.com', 'Surabaya', 42);

-- Insert sample RFM features
INSERT INTO rfm_features (customer_id, recency, frequency, monetary, segment_name, rfm_score, last_purchase_date) VALUES
  ('CUST001', 5, 12, 2500000, 'Champions', '555', '2025-11-26'),
  ('CUST002', 8, 10, 1980000, 'Champions', '554', '2025-11-24'),
  ('CUST003', 3, 15, 3200000, 'Champions', '555', '2025-11-27');
```

### 4. Konfigurasi Environment Variables

Pastikan `.env` di `insight-backend` sudah punya:

```env
PORT=4000
SUPABASE_URL=https://ttbjydvocmzubofowitg.supabase.co
SUPABASE_KEY=<your-anon-key>
SUPABASE_DB_URL=postgresql://postgres:<password>@db.ttbjydvocmzubofowitg.supabase.co:5432/postgres
```

### 5. Start Backend Server

```bash
cd insight-backend
npm run dev
```

Backend akan konek ke Supabase dan fetch real data dari database.

## Troubleshooting

### Connection Issue (IPv6)

Jika ada error IPv6 saat koneksi Supabase:

1. Cek firewall settings
2. Alternatif: Gunakan mock data (sudah built-in di controller)

### Tables Not Found

Jika API masih return error "table tidak ada":

1. Verifikasi migration sudah dijalankan
2. Check di Supabase SQL Editor: `SELECT * FROM information_schema.tables WHERE table_schema = 'public';`
3. Verifikasi connection string di `.env` benar

### Test Connection

```bash
# Test dari terminal
curl http://localhost:4000/api/segments

# Harus return segments data (real atau mock)
```

## Next Steps

1. ✅ Setup database tables di Supabase
2. ✅ Insert sample data
3. ✅ Test API endpoints
4. ➜ Connect frontend ke backend API
5. ➜ Deploy ke production

---

**Created:** 2025-11-28  
**Project:** iNsight - RFM Segmentation Analytics
