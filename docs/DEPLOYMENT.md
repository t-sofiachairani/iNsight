
# 🚀 Deployment Guide - iNsight Production

> Complete deployment guide for the production environment

**Version**: 1.0.0
**Last Updated**: December 14, 2025
**Status**: ✅ Production Ready

---


## 📑 Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Database Migration](#database-migration)
4. [Backend Deployment](#backend-deployment)
5. [Frontend Deployment](#frontend-deployment)
6. [ML Service Scheduling](#ml-service-scheduling)
7. [Monitoring & Logging](#monitoring--logging)
8. [Security Best Practices](#security-best-practices)
9. [Scaling Considerations](#scaling-considerations)
10. [Rollback Strategy](#rollback-strategy)

---


## ✅ Pre-Deployment Checklist

### Code Quality

- [ ] All tests pass
- [ ] No console.log or debug statements in production code
- [ ] Code linting passes (ESLint for frontend, no Python warnings)
- [ ] Dependencies updated to stable versions
- [ ] Security vulnerabilities resolved (`npm audit`, `pip check`)

### Configuration

- [ ] Environment variables configured for production
- [ ] Database connection strings updated
- [ ] API keys secured (not hardcoded)
- [ ] CORS settings configured for production domain
- [ ] Rate limiting enabled

### Database

- [ ] Database migration tested
- [ ] Database backup configured
- [ ] Indexes created for performance
- [ ] Data seeded (segments, initial templates)

### Performance

- [ ] Frontend bundle size optimized (< 1MB)
- [ ] API response time acceptable (< 500ms)
- [ ] Database queries optimized (no N+1 queries)
- [ ] Static assets cached

---


## 🌍 Environment Setup

### Deployment Options

#### Option 1: Cloud Platform (Recommended)

**Backend:**
- **Vercel** (Node.js)
- **Railway** (Node.js + PostgreSQL)
- **Render** (Full stack)
- **AWS EC2** (Custom setup)

**Frontend:**
- **Vercel** (Recommended for Vite/React)
- **Netlify**
- **Cloudflare Pages**
- **AWS S3 + CloudFront**

**Database:**
- **Supabase** (Already configured)

#### Option 2: VPS (DigitalOcean, Linode, AWS EC2)

Benefits:
- Full control over environment
- Lower cost for high traffic
- Flexibility for custom configuration

---

npm start

## 🗄️ Database Migration

### Step 1: Set Up Production Database

**Using Supabase:**

1. **Create Production Project**
  ```
  - Go to https://supabase.com
  - Create a new project (Production)
  - Choose the region closest to your users
  - Choose a strong password
  ```

2. **Get Connection Details**
  ```
  Project Settings → Database
  - Copy Connection String (Transaction mode)
  - Copy Project URL
  - Copy anon/public API key
  ```

3. **Set Up Connection Pooling**
  ```
  Database → Connection Pooling
  - Enable Transaction Pooler (Port 5432)
  - Max connections: 15-20 (adjust to your plan)
  ```

### Step 2: Run Migration

**Automatic Migration (Recommended):**

```bash
cd insight-backend

# Set production database URL
export SUPABASE_DB_URL="postgresql://postgres:password@db.xxx.supabase.co:5432/postgres"

# Start server (migration auto-executes on startup)

```

**Manual Migration:**

```sql
# Connect to Supabase SQL Editor
# Copy and paste content from: insight-backend/migrations/001_initial_schema.sql
# Execute SQL script
```

### Step 3: Seed Initial Data

```bash
# Seed email templates
cd scripts
node create-templates.js
```

### Step 4: Run RFM Pipeline

```bash
cd ml-service
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Set production DB URL
export SUPABASE_DB_URL="postgresql://..."

# Run pipeline
python rfm_pipeline.py
```
---

sudo apt install -y nodejs
sudo npm install -g pm2

## 🖥️ Backend Deployment

### Option A: Deploy to Vercel (Recommended)

**Step 1: Install Vercel CLI**

```bash
npm install -g vercel
```

**Step 2: Project Configuration**

Create `vercel.json` in `insight-backend/`:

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

**Step 3: Deploy**

```bash
cd insight-backend
vercel --prod

# Follow prompts:
# - Project name: insight-backend
# - Framework: Other
# - Set environment variables
```

**Step 4: Set Environment Variables**

```bash
# Via Vercel Dashboard or CLI
vercel env add SUPABASE_URL production
vercel env add SUPABASE_KEY production
vercel env add SUPABASE_DB_URL production
vercel env add GOOGLE_API_KEY production
vercel env add PORT production
```

### Option B: Deploy to Railway

**Step 1: Install Railway CLI**

```bash
npm install -g railway
```

**Step 2: Initialize Project**

```bash
cd insight-backend
railway login
railway init
```

**Step 3: Add Environment Variables**

```bash
railway variables set SUPABASE_URL="https://xxx.supabase.co"
railway variables set SUPABASE_KEY="your-key"
railway variables set SUPABASE_DB_URL="postgresql://..."
railway variables set GOOGLE_API_KEY="your-key"
railway variables set PORT=4000
```

**Step 4: Deploy**

```bash
railway up
```

### Option C: Deploy to VPS (Ubuntu)

**Step 1: Set Up Server**

```bash
# SSH to server
ssh user@your-server-ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -


# Install PM2 (Process Manager)
---

# Install Git
sudo apt install -y git
```

**Step 2: Clone Repository**

```bash
cd /var/www
sudo git clone https://github.com/t-sofiachairani/iNsight.git
cd iNsight/insight-backend
sudo npm install --production
```

**Step 3: Configure Environment**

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

**Step 4: Start with PM2**

```bash
# Start application
pm2 start src/server.js --name "insight-backend"

# Save PM2 configuration
pm2 save

# Set up auto-restart on reboot
pm2 startup
```

**Step 5: Configure Nginx**

```bash
sudo apt install -y nginx

# Create Nginx configuration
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
# Enable site
sudo ln -s /etc/nginx/sites-available/insight-backend /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

**Step 6: Set Up SSL with Let's Encrypt**

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d api.yourdomain.com
```

npm install -g vercel

## 🎨 Frontend Deployment

### Option A: Deploy to Vercel (Recommended)

**Step 1: Build Configuration**

Update `insight-frontend/.env.production`:

```env
VITE_API_URL=https://api.yourdomain.com
VITE_ENV=production
```

**Step 2: Deploy**

```bash
cd insight-frontend

# Install Vercel CLI (if not installed)


# Deploy
vercel --prod
```

**Step 3: Configure via Dashboard**

```
Vercel Dashboard:
- Build Command: npm run build
- Output Directory: dist
- Install Command: npm install
- Framework Preset: Vite
```

### Option B: Deploy to Netlify

**Step 1: Production Build**

```bash
cd insight-frontend
npm run build
```

**Step 2: Install Netlify CLI**

```bash
npm install -g netlify-cli
```

**Step 3: Deploy**

```bash
netlify deploy --prod --dir=dist
```

### Option C: Deploy to VPS

**Step 1: Build**

```bash
cd insight-frontend
npm run build
```

**Step 2: Copy to Server**

```bash
# From local machine
scp -r dist/* user@server:/var/www/insight-frontend/
```

**Step 3: Configure Nginx**

```bash
# On server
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

  # Cache static assets
  location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
  }

  # Gzip Compression
  gzip on;
  gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/insight-frontend /etc/nginx/sites-enabled/

# Test and restart
sudo nginx -t
sudo systemctl restart nginx

# Set up SSL
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
---

on:
jobs:

## ⏰ ML Service Scheduling

### Option 1: Cron Job (VPS/Linux)

**Step 1: Create Cron Script**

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

**Step 2: Set Up Cron**

```bash
crontab -e
```

```cron
# Run RFM pipeline every Monday at 2 AM
0 2 * * 1 /opt/insight/run-rfm-pipeline.sh

# Run RFM pipeline every day at 3 AM
0 3 * * * /opt/insight/run-rfm-pipeline.sh

# Run RFM pipeline every Sunday at 1 AM
0 1 * * 0 /opt/insight/run-rfm-pipeline.sh
```

### Option 2: GitHub Actions (Cloud)

Create `.github/workflows/rfm-pipeline.yml`:

```yaml
name: Run RFM Pipeline


  schedule:
    - cron: '0 2 * * 1'  # Every Monday at 2 AM UTC
  workflow_dispatch:  # Manual trigger

---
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

Add secret in GitHub:
```
Repository → Settings → Secrets → Actions
Add: SUPABASE_DB_URL
```


## 📊 Monitoring & Logging

### Application Monitoring

**Option 1: PM2 Monitoring (VPS)**

```bash
# View logs
pm2 logs insight-backend

# Real-time monitoring
pm2 monit

# View metrics
pm2 status
```

**Option 2: Cloud Platform Logs**

- **Vercel:** Dashboard → Deployments → Logs
- **Railway:** Dashboard → Deployments → Logs
- **Netlify:** Dashboard → Deploys → Deploy log

### Error Tracking

**Setup Sentry (Recommended):**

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

// Add error handler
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

### Database Monitoring

**Supabase Dashboard:**
- Monitor query performance
- Check connection pool usage
- Review slow queries
- Set alerts for high CPU/memory

---


## 🔒 Security Best Practices

### Environment Variables

**Never commit:**
- ❌ `.env` file
- ❌ API keys
- ❌ Database passwords
- ❌ JWT secrets

**Always:**
- ✅ Use `.env.example` template
- ✅ Store secrets in platform environment variables
- ✅ Rotate API keys regularly
- ✅ Use different keys for dev/staging/production

### CORS Configuration

**Production (insight-backend/src/app.js):**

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

**Configuration (src/app.js):**

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per windowMs
  message: 'Too many requests from this IP'
});

app.use('/api/', limiter);

// Stricter limit for AI endpoint
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 requests per hour
  message: 'AI quota exceeded. Please try again later.'
});

app.use('/api/ai/', aiLimiter);
```

### HTTPS/SSL

**Always use HTTPS in production:**
- ✅ Let's Encrypt (free) via Certbot
- ✅ Cloudflare SSL (free)
- ✅ Platform-managed SSL (Vercel, Netlify)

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


## 📈 Scaling Considerations

### Database Optimization

**Indexes:**

```sql
# Transaction search
CREATE INDEX idx_transactions_customer ON transactions(customer_id);
CREATE INDEX idx_transactions_date ON transactions(transaction_date);

# RFM queries
CREATE INDEX idx_rfm_segment ON rfm_features(segment_name);
CREATE INDEX idx_rfm_recency ON rfm_features(recency);

# Email templates
CREATE INDEX idx_templates_segment ON email_templates(segment_id);
CREATE INDEX idx_templates_status ON email_templates(status);
```

**Connection Pooling:**

```javascript
// Increase pool size for high traffic
const supabase = createClient(url, key, {
  db: {
    poolSize: 20  // Default: 10
  }
});
```

### Backend Scaling

**Horizontal Scaling:**
- Use a load balancer (Nginx, AWS ALB)
- Run multiple backend instances
- Stateless API architecture

**Vertical Scaling:**
- Increase server RAM/CPU
- Optimize memory usage
- Enable Node.js clustering

```javascript
// src/server.js with clustering
import cluster from 'cluster';
import os from 'os';

if (cluster.isPrimary) {
  const numCPUs = os.cpus().length;
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  // Start server
  app.listen(PORT);
}
```

### Frontend Optimization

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

**CDN for Static Assets:**
- Use Cloudflare CDN
- Enable browser caching
- Optimize images (WebP format)
- Minify CSS/JS bundles

---


## 🔄 Rollback Strategy

### Frontend Rollback

**Vercel/Netlify:**
```
Dashboard → Deployments → Select previous deployment → Promote to Production
```

**VPS:**
```bash
# Save previous build
cd /var/www/insight-frontend
mv dist dist-backup
mv dist-old dist
sudo systemctl reload nginx
```

### Backend Rollback

**Platform (Vercel/Railway):**
```
Dashboard → Deployments → Revert to previous version
```

**VPS with PM2:**
```bash
cd /var/www/iNsight
git log --oneline  # Find commit hash
git checkout <previous-commit-hash>
cd insight-backend
npm install
pm2 restart insight-backend
```

### Database Rollback

**⚠️ WARNING: Database rollback is risky!**

**Best Practice:**
1. Always backup before migration
2. Test migration in staging first
3. Use reversible migrations

**Backup before deployment:**
```bash
# Supabase backup
# Dashboard → Database → Backups → Create backup

# Manual backup
pg_dump $SUPABASE_DB_URL > backup-$(date +%Y%m%d).sql
```

**Restore from backup:**
```sql
# Via Supabase Dashboard → Database → Restore
# Or manually:
psql $SUPABASE_DB_URL < backup-20251214.sql
```

---


## 🎯 Deployment Checklist

### Pre-Deployment

- [ ] Code tested locally
- [ ] All environment variables configured
- [ ] Database migration tested
- [ ] Security headers configured
- [ ] CORS configured for production domain
- [ ] Rate limiting enabled
- [ ] Error tracking set up (Sentry)

### During Deployment

- [ ] Database backup created
- [ ] Backend deployed successfully
- [ ] Frontend deployed successfully
- [ ] Environment variables verified
- [ ] DNS configured (if using custom domain)
- [ ] SSL certificate active

### Post-Deployment

- [ ] Smoke tests pass (main features)
- [ ] API endpoints respond
- [ ] Frontend loads correctly
- [ ] Database connection works
- [ ] Monitor logs for errors
- [ ] RFM pipeline scheduled
- [ ] Email templates seeded

---


## 📞 Support & Maintenance

### Routine Maintenance Tasks

**Daily:**
- Monitor error logs
- Check API uptime
- Review database performance

**Weekly:**
- Run RFM pipeline
- Check disk space usage
- Review security logs

**Monthly:**
- Update dependencies
- Rotate API keys
- Review database backups
- Optimize performance

---

**Status**: ✅ **Production Ready**
**Version**: 1.0.0
**Last Updated**: December 14, 2025

---

_Deployment guide for a modern full-stack application with security and scalability in mind_
