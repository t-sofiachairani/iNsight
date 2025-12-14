# 🚀 Panduan Deployment - iNsight Production

> Panduan deployment lengkap untuk environment produksi

**Versi**: 1.0.0
**Terakhir Diperbarui**: 14 Desember 2025
**Status**: ✅ Siap untuk Produksi

---

## 📑 Daftar Isi

1. [Checklist Pra-Deployment](#checklist-pra-deployment)
2. [Pengaturan Environment](#pengaturan-environment)
3. [Migrasi Database](#migrasi-database)
4. [Deployment Backend](#deployment-backend)
5. [Deployment Frontend](#deployment-frontend)
6. [Penjadwalan Layanan ML](#penjadwalan-layanan-ml)
7. [Monitoring & Logging](#monitoring--logging)
8. [Best Practices Keamanan](#best-practices-keamanan)
9. [Pertimbangan Scaling](#pertimbangan-scaling)
10. [Strategi Rollback](#strategi-rollback)

---

## ✅ Checklist Pra-Deployment

### Kualitas Kode

- [ ] Semua test berhasil
- [ ] Tidak ada console.log atau debug statements di kode produksi
- [ ] Code linting berhasil (ESLint untuk frontend, tidak ada warning Python)
- [ ] Dependencies diperbarui ke versi stabil
- [ ] Kerentanan keamanan diselesaikan (`npm audit`, `pip check`)

### Konfigurasi

- [ ] Environment variables dikonfigurasi untuk produksi
- [ ] Connection strings database diperbarui
- [ ] API keys diamankan (tidak hardcoded)
- [ ] Pengaturan CORS dikonfigurasi untuk domain produksi
- [ ] Rate limiting diaktifkan

### Database

- [ ] Migrasi database diuji
- [ ] Backup database dikonfigurasi
- [ ] Indeks dibuat untuk performa
- [ ] Data di-seed (segments, template awal)

### Performa

- [ ] Ukuran bundle frontend dioptimasi (< 1MB)
- [ ] Waktu respons API dapat diterima (< 500ms)
- [ ] Query database dioptimasi (tidak ada query N+1)
- [ ] Aset statis di-cache

---

## 🌍 Pengaturan Environment

### Opsi Deployment

#### Opsi 1: Cloud Platform (Direkomendasikan)

**Backend:**
- **Vercel** (Node.js)
- **Railway** (Node.js + PostgreSQL)
- **Render** (Full stack)
- **AWS EC2** (Setup custom)

**Frontend:**
- **Vercel** (Direkomendasikan untuk Vite/React)
- **Netlify**
- **Cloudflare Pages**
- **AWS S3 + CloudFront**

**Database:**
- **Supabase** (Sudah dikonfigurasi)

#### Opsi 2: VPS (DigitalOcean, Linode, AWS EC2)

Keuntungan:
- Kontrol penuh atas environment
- Biaya lebih rendah untuk traffic tinggi
- Fleksibilitas untuk konfigurasi custom

---

## 🗄️ Migrasi Database

### Langkah 1: Setup Database Produksi

**Menggunakan Supabase:**

1. **Buat Proyek Produksi**
   ```
   - Buka https://supabase.com
   - Buat proyek baru (Production)
   - Pilih region terdekat dengan pengguna
   - Pilih password yang kuat
   ```

2. **Dapatkan Detail Koneksi**
   ```
   Project Settings → Database
   - Copy Connection String (mode Transaction)
   - Copy Project URL
   - Copy anon/public API key
   ```

3. **Atur Connection Pooling**
   ```
   Database → Connection Pooling
   - Aktifkan Transaction Pooler (Port 5432)
   - Max connections: 15-20 (sesuaikan dengan plan)
   ```

### Langkah 2: Jalankan Migrasi

**Migrasi Otomatis (Direkomendasikan):**

```bash
cd insight-backend

# Set URL database produksi
export SUPABASE_DB_URL="postgresql://postgres:password@db.xxx.supabase.co:5432/postgres"

# Jalankan server (migrasi auto-execute saat startup)
npm start
```

**Migrasi Manual:**

```sql
-- Koneksi ke Supabase SQL Editor
-- Copy paste konten dari: insight-backend/migrations/001_initial_schema.sql
-- Eksekusi script SQL
```

### Langkah 3: Seed Data Awal

```bash
# Seed email templates
cd scripts
node create-templates.js
```

### Langkah 4: Jalankan Pipeline RFM

```bash
cd ml-service
source venv/bin/activate  # atau venv\Scripts\activate di Windows

# Set URL DB produksi
export SUPABASE_DB_URL="postgresql://..."

# Jalankan pipeline
python rfm_pipeline.py
```

---

## 🖥️ Deployment Backend

### Opsi A: Deploy ke Vercel (Direkomendasikan)

**Langkah 1: Install Vercel CLI**

```bash
npm install -g vercel
```

**Langkah 2: Konfigurasi Proyek**

Buat `vercel.json` di `insight-backend/`:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "src/server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "src/server.js"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

**Langkah 3: Deploy**

```bash
cd insight-backend
vercel --prod

# Ikuti prompts:
# - Nama proyek: insight-backend
# - Framework: Other
# - Set environment variables
```

**Langkah 4: Set Environment Variables**

```bash
# Via Vercel Dashboard atau CLI
vercel env add SUPABASE_URL production
vercel env add SUPABASE_KEY production
vercel env add SUPABASE_DB_URL production
vercel env add GOOGLE_API_KEY production
vercel env add PORT production
```

### Opsi B: Deploy ke Railway

**Langkah 1: Install Railway CLI**

```bash
npm install -g railway
```

**Langkah 2: Inisialisasi Proyek**

```bash
cd insight-backend
railway login
railway init
```

**Langkah 3: Tambahkan Environment Variables**

```bash
railway variables set SUPABASE_URL="https://xxx.supabase.co"
railway variables set SUPABASE_KEY="your-key"
railway variables set SUPABASE_DB_URL="postgresql://..."
railway variables set GOOGLE_API_KEY="your-key"
railway variables set PORT=4000
```

**Langkah 4: Deploy**

```bash
railway up
```

### Opsi C: Deploy ke VPS (Ubuntu)

**Langkah 1: Setup Server**

```bash
# SSH ke server
ssh user@your-server-ip

# Update sistem
sudo apt update && sudo apt upgrade -y

# Install Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 (Process Manager)
sudo npm install -g pm2

# Install Git
sudo apt install -y git
```

**Langkah 2: Clone Repository**

```bash
cd /var/www
sudo git clone https://github.com/t-sofiachairani/iNsight.git
cd iNsight/insight-backend
sudo npm install --production
```

**Langkah 3: Konfigurasi Environment**

```bash
sudo nano .env
```

```env
PORT=4000
NODE_ENV=production
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=your-key
SUPABASE_DB_URL=postgresql://...
GOOGLE_API_KEY=your-key
```

**Langkah 4: Mulai dengan PM2**

```bash
# Mulai aplikasi
pm2 start src/server.js --name "insight-backend"

# Simpan konfigurasi PM2
pm2 save

# Setup auto-restart saat reboot
pm2 startup
```

**Langkah 5: Konfigurasi Nginx**

```bash
sudo apt install -y nginx

# Buat konfigurasi Nginx
sudo nano /etc/nginx/sites-available/insight-backend
```

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Aktifkan site
sudo ln -s /etc/nginx/sites-available/insight-backend /etc/nginx/sites-enabled/

# Test konfigurasi
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

**Langkah 6: Setup SSL dengan Let's Encrypt**

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

---

## 🎨 Deployment Frontend

### Opsi A: Deploy ke Vercel (Direkomendasikan)

**Langkah 1: Konfigurasi Build**

Update `insight-frontend/.env.production`:

```env
VITE_API_URL=https://api.yourdomain.com
VITE_ENV=production
```

**Langkah 2: Deploy**

```bash
cd insight-frontend

# Install Vercel CLI (jika belum)
npm install -g vercel

# Deploy
vercel --prod
```

**Langkah 3: Konfigurasi via Dashboard**

```
Vercel Dashboard:
- Build Command: npm run build
- Output Directory: dist
- Install Command: npm install
- Framework Preset: Vite
```

### Opsi B: Deploy ke Netlify

**Langkah 1: Build Produksi**

```bash
cd insight-frontend
npm run build
```

**Langkah 2: Install Netlify CLI**

```bash
npm install -g netlify-cli
```

**Langkah 3: Deploy**

```bash
netlify deploy --prod --dir=dist
```

### Opsi C: Deploy ke VPS

**Langkah 1: Build**

```bash
cd insight-frontend
npm run build
```

**Langkah 2: Copy ke Server**

```bash
# Dari mesin lokal
scp -r dist/* user@server:/var/www/insight-frontend/
```

**Langkah 3: Konfigurasi Nginx**

```bash
# Di server
sudo nano /etc/nginx/sites-available/insight-frontend
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    root /var/www/insight-frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache aset statis
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Kompresi Gzip
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

```bash
# Aktifkan site
sudo ln -s /etc/nginx/sites-available/insight-frontend /etc/nginx/sites-enabled/

# Test dan restart
sudo nginx -t
sudo systemctl restart nginx

# Setup SSL
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## ⏰ Penjadwalan Layanan ML

### Opsi 1: Cron Job (VPS/Linux)

**Langkah 1: Buat Script Cron**

```bash
sudo nano /opt/insight/run-rfm-pipeline.sh
```

```bash
#!/bin/bash
cd /var/www/iNsight/ml-service
source venv/bin/activate
python rfm_pipeline.py >> /var/log/rfm-pipeline.log 2>&1
```

```bash
sudo chmod +x /opt/insight/run-rfm-pipeline.sh
```

**Langkah 2: Setup Cron**

```bash
crontab -e
```

```cron
# Jalankan pipeline RFM setiap Senin jam 2 pagi
0 2 * * 1 /opt/insight/run-rfm-pipeline.sh

# Jalankan pipeline RFM setiap hari jam 3 pagi
0 3 * * * /opt/insight/run-rfm-pipeline.sh

# Jalankan pipeline RFM setiap minggu pada Minggu jam 1 pagi
0 1 * * 0 /opt/insight/run-rfm-pipeline.sh
```

### Opsi 2: GitHub Actions (Cloud)

Buat `.github/workflows/rfm-pipeline.yml`:

```yaml
name: Run RFM Pipeline

on:
  schedule:
    - cron: '0 2 * * 1'  # Setiap Senin jam 2 pagi UTC
  workflow_dispatch:  # Trigger manual

jobs:
  run-pipeline:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.12'

      - name: Install dependencies
        run: |
          cd ml-service
          pip install -r requirements.txt

      - name: Run RFM Pipeline
        env:
          SUPABASE_DB_URL: ${{ secrets.SUPABASE_DB_URL }}
        run: |
          cd ml-service
          python rfm_pipeline.py
```

Tambahkan secret di GitHub:
```
Repository → Settings → Secrets → Actions
Tambah: SUPABASE_DB_URL
```

---

## 📊 Monitoring & Logging

### Monitoring Aplikasi

**Opsi 1: Monitoring PM2 (VPS)**

```bash
# Lihat logs
pm2 logs insight-backend

# Monitor real-time
pm2 monit

# Lihat metrik
pm2 status
```

**Opsi 2: Log Cloud Platform**

- **Vercel:** Dashboard → Deployments → Logs
- **Railway:** Dashboard → Deployments → Logs
- **Netlify:** Dashboard → Deploys → Deploy log

### Pelacakan Error

**Setup Sentry (Direkomendasikan):**

```bash
npm install @sentry/node @sentry/vite-plugin
```

**Backend (src/server.js):**

```javascript
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

// Tambahkan error handler
app.use(Sentry.Handlers.errorHandler());
```

**Frontend (src/main.jsx):**

```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: import.meta.env.VITE_ENV,
  integrations: [new Sentry.BrowserTracing()],
  tracesSampleRate: 1.0,
});
```

### Monitoring Database

**Supabase Dashboard:**
- Monitor performa query
- Periksa penggunaan connection pool
- Review query yang lambat
- Atur alert untuk CPU/memory tinggi

---

## 🔒 Best Practices Keamanan

### Environment Variables

**Jangan pernah commit:**
- ❌ File `.env`
- ❌ API keys
- ❌ Password database
- ❌ JWT secrets

**Selalu:**
- ✅ Gunakan template `.env.example`
- ✅ Simpan secrets di environment variables platform
- ✅ Rotasi API keys secara berkala
- ✅ Gunakan key berbeda untuk dev/staging/production

### Konfigurasi CORS

**Produksi (insight-backend/src/app.js):**

```javascript
import cors from 'cors';

const allowedOrigins = [
  'https://yourdomain.com',
  'https://www.yourdomain.com'
];

app.use(cors({
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
```

### Rate Limiting

**Install express-rate-limit:**

```bash
npm install express-rate-limit
```

**Konfigurasi (src/app.js):**

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 100, // 100 request per windowMs
  message: 'Terlalu banyak request dari IP ini'
});

app.use('/api/', limiter);

// Limit lebih ketat untuk endpoint AI
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 jam
  max: 20, // 20 request per jam
  message: 'Kuota AI terlampaui. Silakan coba lagi nanti.'
});

app.use('/api/ai/', aiLimiter);
```

### HTTPS/SSL

**Selalu gunakan HTTPS di produksi:**
- ✅ Let's Encrypt (gratis) via Certbot
- ✅ Cloudflare SSL (gratis)
- ✅ SSL yang dikelola platform (Vercel, Netlify)

### Security Headers

```javascript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

---

## 📈 Pertimbangan Scaling

### Optimasi Database

**Indeks:**

```sql
-- Pencarian transaksi
CREATE INDEX idx_transactions_customer ON transactions(customer_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);

-- Query RFM
CREATE INDEX idx_rfm_segment ON rfm_features(segment_name);
CREATE INDEX idx_rfm_recency ON rfm_features(recency);

-- Template email
CREATE INDEX idx_templates_segment ON email_templates(segment_id);
CREATE INDEX idx_templates_status ON email_templates(status);
```

**Connection Pooling:**

```javascript
// Tingkatkan pool size untuk traffic tinggi
const supabase = createClient(url, key, {
  db: {
    poolSize: 20  // Default: 10
  }
});
```

### Scaling Backend

**Horizontal Scaling:**
- Gunakan load balancer (Nginx, AWS ALB)
- Jalankan beberapa instance backend
- Arsitektur session-less (stateless API)

**Vertical Scaling:**
- Tingkatkan RAM/CPU server
- Optimasi penggunaan memori
- Aktifkan Node.js clustering

```javascript
// src/server.js dengan clustering
import cluster from 'cluster';
import os from 'os';

if (cluster.isPrimary) {
  const numCPUs = os.cpus().length;
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  // Mulai server
  app.listen(PORT);
}
```

### Optimasi Frontend

**Code Splitting:**

```javascript
// Lazy load routes
import { lazy, Suspense } from 'react';

const SegmentationPage = lazy(() => import('./components/segmentation/SegmentationPage'));
const EmailCMSPage = lazy(() => import('./components/email/EmailCMSPage'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        <Route path="/segmentation" element={<SegmentationPage />} />
        <Route path="/email" element={<EmailCMSPage />} />
      </Routes>
    </Suspense>
  );
}
```

**CDN untuk Aset Statis:**
- Gunakan Cloudflare CDN
- Aktifkan browser caching
- Optimasi gambar (format WebP)
- Minify bundle CSS/JS

---

## 🔄 Strategi Rollback

### Rollback Frontend

**Vercel/Netlify:**
```
Dashboard → Deployments → Pilih deployment sebelumnya → Promote to Production
```

**VPS:**
```bash
# Simpan build sebelumnya
cd /var/www/insight-frontend
mv dist dist-backup
mv dist-old dist
sudo systemctl reload nginx
```

### Rollback Backend

**Platform (Vercel/Railway):**
```
Dashboard → Deployments → Revert to previous version
```

**VPS dengan PM2:**
```bash
cd /var/www/iNsight
git log --oneline  # Temukan commit hash
git checkout <previous-commit-hash>
cd insight-backend
npm install
pm2 restart insight-backend
```

### Rollback Database

**⚠️ PERHATIAN: Rollback database berisiko!**

**Best Practice:**
1. Selalu backup sebelum migrasi
2. Test migrasi di staging dulu
3. Gunakan migrasi yang dapat dibalik

**Backup sebelum deployment:**
```bash
# Backup Supabase
# Dashboard → Database → Backups → Create backup

# Backup manual
pg_dump $SUPABASE_DB_URL > backup-$(date +%Y%m%d).sql
```

**Restore dari backup:**
```sql
-- Via Supabase Dashboard → Database → Restore
-- Atau manual:
psql $SUPABASE_DB_URL < backup-20251214.sql
```

---

## 🎯 Checklist Deployment

### Pra-Deployment

- [ ] Kode diuji secara lokal
- [ ] Semua environment variables dikonfigurasi
- [ ] Migrasi database diuji
- [ ] Security headers dikonfigurasi
- [ ] CORS dikonfigurasi untuk domain produksi
- [ ] Rate limiting diaktifkan
- [ ] Error tracking di-setup (Sentry)

### Selama Deployment

- [ ] Backup database dibuat
- [ ] Backend berhasil di-deploy
- [ ] Frontend berhasil di-deploy
- [ ] Environment variables diverifikasi
- [ ] DNS dikonfigurasi (jika custom domain)
- [ ] Sertifikat SSL aktif

### Pasca-Deployment

- [ ] Smoke tests berhasil (test fitur utama)
- [ ] Endpoint API merespons
- [ ] Frontend load dengan benar
- [ ] Koneksi database bekerja
- [ ] Monitor logs untuk error
- [ ] Pipeline RFM dijadwalkan
- [ ] Template email di-seed

---

## 📞 Dukungan & Maintenance

### Tugas Maintenance Rutin

**Harian:**
- Monitor error logs
- Periksa uptime API
- Review performa database

**Mingguan:**
- Jalankan pipeline RFM
- Periksa penggunaan disk space
- Review security logs

**Bulanan:**
- Update dependencies
- Rotasi API keys
- Review backup database
- Optimasi performa

---

**Status**: ✅ **Siap untuk Produksi**
**Versi**: 1.0.0
**Terakhir Diperbarui**: 14 Desember 2025

---

_Panduan deployment untuk aplikasi full-stack modern dengan mempertimbangkan keamanan dan skalabilitas_
