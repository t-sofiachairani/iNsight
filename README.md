<h1 align="center">📱 iNsight</h1>
<p align="center">
  <strong>AI-Driven Customer Segmentation for iPhone Retailers</strong>
</p>
<p align="center">
  Segmentation • AI Persona • AI Strategy • Machine Learning • RFM Analytics
</p>

---

## 🚀 Overview

**iNsight** adalah platform **customer intelligence** untuk retail iPhone yang menggabungkan  
**K-Means Clustering**, **data analytics**, dan **AI Agent berbasis LLM Gemini**  
untuk menghasilkan:

- **Customer Segmentation** berbasis machine learning (K-Means Clustering)
- **AI Persona**: AI Agent berbasis LLM Gemini yang menjelaskan pain points, goals, dan behavior traits setiap segmen customer
- **AI Strategy**: AI Agent berbasis LLM Gemini yang men-generate strategi marketing yang relevan per segmen di antaranya targeting, positioning, dan campaign ideas dan personalized promo & retention plan
- **Churn Early Warning System** yang mengidentifikasi pelanggan (cth: sleeping regulars, price-sensitive one-timers) dan memberikan automation email
- **Email CMS**: Sistem pengelolaan email template dan campaign yang terintegrasi dengan segmentasi customer, mendukung personalisasi konten dengan variable substitution ({{customer_name}}, {{segment_name}}, dll)

Dibangun sebagai capstone project Asah 2025, iNsight didesain dengan arsitektur modern, clean, dan scalable.

---

## ✨ Main Features

### 🎯 Customer Segmentation
- **4 Segments**: Premium Loyalist, Rising Stars, Sleeping Regulars, Price-Sensitive One-Timers
- **RFM Analysis**: Recency, Frequency, Monetary metrics
- **K-Means Clustering**: Unsupervised machine learning algorithm
- **Real-time Analytics**: Dashboard with segment statistics

### 🤖 AI-Driven Insights
- **AI Persona Generator**: Generate customer personas per segment with Gemini AI
- **AI Strategy Generator**: Automated marketing strategy recommendations
- **AI Email Enhancement**: Enhance email content for higher engagement
- **Context-Aware**: AI understands each segment's characteristics

### ⚠️ Early Warning System
- **Risk Score**: Automatic calculation (0-120 scale)
- **Churn Prevention**: Identify customers at risk of stopping purchases
- **Targeted Intervention**: Manual email intervention for high-risk customers
- **Segment Filter**: Focus on Sleeping Regulars & Price-Sensitive One-Timers

### 📧 Email CMS
- **Template Management**: Create, edit, delete email templates
- **Variable Substitution**: Dynamic personalization ({{customer_name}}, {{segment_name}}, etc.)
- **Campaign Tracking**: Monitor open rate, click rate, conversions
- **Segment Targeting**: Send targeted emails per customer segment

---

## 🎯 Customer Segments

iNsight identifies 4 customer segments with distinct characteristics:

| Segment | Count | Recency | Frequency | Monetary | Characteristics |
|---------|-------|---------|-----------|----------|---------------|
| **Premium Loyalist** | 239 (0.58%) | 10-50 days | 5-20 | Rp 15-50M+ | Best customers, routine high-value purchases |
| **Rising Stars** | 6,894 (16.76%) | 20-80 days | 3-8 | Rp 8-20M | Growing customers, high potential |
| **Sleeping Regulars** | 15,267 (37.11%) | 120-300 days | 3-10 | Rp 5-15M | Previously active, now inactive |
| **Price-Sensitive One-Timers** | 18,743 (45.55%) | 150-400 days | 1-2 | Rp 2-8M | One-time or infrequent buyers |

**Total Customers:** 41,143

### Marketing Strategy per Segment

**Premium Loyalist:**
- VIP treatment & exclusive benefits
- Early access to new products
- Highest discount (25% - VIP25)
- Dedicated support

**Rising Stars:**
- Nurture & momentum building
- Loyalty program enrollment
- Moderate discount (10% - STAR10)
- Referral incentives

**Sleeping Regulars:**
- Win-back campaigns
- Aggressive re-engagement (20% - COMEBACK20)
- Product recommendations based on history
- Urgency messaging

**Price-Sensitive One-Timers:**
- Activation campaigns
- Focus on value proposition (15% - SAVE15)
- Bundle deals & promotions
- Trust signals & social proof

---

## 🧪 Tech Stack

| Layer                | Technology                                     |
| -------------------- | ---------------------------------------------- |
| **Frontend**         | React 19, Vite 7, Tailwind CSS 4, Lucide React |
| **Backend**          | Node.js 22, Express 4, ES Modules              |
| **Database**         | Supabase (PostgreSQL) - REST API               |
| **Machine Learning** | Python 3.12, Pandas, NumPy, Scikit-Learn, PCA  |
| **AI**               | Gemini LLM (AI Agent)                          |
| **Tools**            | Git, GitHub, Nodemon                           |

---

## 📁 Project Structure

```
iNsight/
├── docs/                    # 📚 Documentation
├── scripts/                 # 🔧 Utility scripts
├── tests/                   # 🧪 Test files
│
├── insight-backend/         # 🖥️ Node.js Express API
│   ├── src/
│   │   ├── config/         # Database & config
│   │   ├── models/         # Data models
│   │   ├── services/       # Business logic
│   │   ├── controllers/    # HTTP handlers
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Express middleware
│   │   ├── libs/           # External integrations (Gemini AI)
│   │   ├── app.js          # Express app
│   │   └── server.js       # Server entry
│   ├── .env                # Environment variables
│   └── package.json
│
├── insight-frontend/       # 🎨 React + Vite
│   ├── src/
│   │   ├── components/    # React components (by feature)
│   │   ├── api/           # API client functions
│   │   ├── constants/     # App constants & config
│   │   ├── utils/         # Helper functions
│   │   ├── libs/          # External libraries
│   │   └── main.jsx       # Entry point
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── ml-service/            # 🤖 Python ML Pipeline
│   ├── rfm_pipeline.py    # RFM segmentation with K-Means
│   └── requirements.txt   # Python dependencies
│
├── ARCHITECTURE.md        # 🏗️ Detailed architecture docs
└── README.md              # This file
```

---

## 🛠️ Installation & Setup

### Prerequisites

- **Node.js** 22.x or higher
- **Python** 3.12 or higher
- **Git**
- **Supabase Account** (free tier) - [Sign up here](https://supabase.com)
- **Google Gemini API Key** (free tier) - [Get key here](https://aistudio.google.com/app/apikey)

### 1️⃣ Clone Repository

```bash
git clone https://github.com/t-sofiachairani/iNsight.git
cd iNsight
```

### 2️⃣ Setup Backend

```bash
cd insight-backend
npm install
```

Create `.env` file in `insight-backend/`:

```env
# Server Configuration
PORT=4000
NODE_ENV=development

# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key
SUPABASE_DB_URL=postgresql://postgres:your-password@db.your-project.supabase.co:5432/postgres

# Google Gemini AI API
# Get API key from: https://aistudio.google.com/app/apikey
GOOGLE_API_KEY=your-google-gemini-api-key
```

Start backend:

```bash
npm run dev
```

Backend will run on: **http://localhost:4000**

### 3️⃣ Setup Frontend

```bash
cd ../insight-frontend
npm install
```

Create `.env` file in `insight-frontend/`:

```env
VITE_API_URL=http://localhost:4000
VITE_ENV=development
```

Start backend:

```bash
npm run dev
```

Frontend will run on: **http://localhost:5173**

### 4️⃣ Setup ML Service (Optional)

```bash
cd ../ml-service
python -m venv venv

# Activate virtual environment
source venv/bin/activate  # macOS/Linux
# OR
venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt
```

Create `.env` file in `ml-service/`:

```env
SUPABASE_DB_URL=postgresql://postgres:your-password@db.your-project.supabase.co:5432/postgres
```

Run RFM pipeline:

```bash
python rfm_pipeline.py
```

---

## 🗄️ Database Setup

### Supabase Configuration

1. **Create Supabase Project**

   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Copy Project URL and API Key

2. **Get Connection Details**

   **For Backend (.env):**
   - Open Project Settings → API
   - Copy `URL` → `SUPABASE_URL`
   - Copy `anon public` key → `SUPABASE_KEY`

   **For Database Connection:**
   - Open Project Settings → Database → Connection String
   - Select **Transaction** mode (port 5432)
   - Copy connection string → `SUPABASE_DB_URL`

3. **Update `.env`**
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your-anon-key
   SUPABASE_DB_URL=postgresql://postgres:password@db.your-project.supabase.co:5432/postgres
   ```

4. **Database Migration**

   Migrations run **automatically** when you start the backend:

   ```bash
   cd insight-backend
   npm start
   # Migration 001_initial_schema.sql will be executed automatically
   ```

   **Tables created:**
   - `customers` (50,000 rows)
   - `products` (12 rows)
   - `transactions` (100,000 rows)
   - `transaction_details` (200,000 rows)
   - `rfm_features` (populated by ML pipeline)
   - `segments` (4 segments)
   - `email_templates`
   - `email_campaigns`
   - `customer_risk_scores` (view)

   **Total:** 432,302+ rows

For complete database schema and ERD, see [docs/DATABASE.md](./docs/DATABASE.md)

---

## 🚀 Running the Application

### Development Mode

**Terminal 1 - Backend:**

```bash
cd insight-backend
npm run dev
```

**Terminal 2 - Frontend:**

```bash
cd insight-frontend
npm run dev
```

### Access Application

- Frontend: **http://localhost:5173**
- Backend API: **http://localhost:4000**
- API Docs: **http://localhost:4000/api/segments**

---

## 📡 API Endpoints

### Segmentation API

| Method | Endpoint                        | Description                      |
| ------ | ------------------------------- | -------------------------------- |
| GET    | `/api/segmentation/segments`                 | Get all segments with statistics |
| GET    | `/api/segmentation/segments/:name/customers` | Get customers per segment         |

### Email CMS API

| Method | Endpoint                         | Description               |
| ------ | -------------------------------- | ------------------------- |
| GET    | `/api/email/templates`           | Get all email templates   |
| GET    | `/api/email/templates/:id`       | Get template by ID        |
| POST   | `/api/email/templates`           | Create new email template |
| PATCH  | `/api/email/templates/:id`       | Update email template     |
| DELETE | `/api/email/templates/:id`       | Delete email template     |
| GET    | `/api/email/campaigns`           | Get all campaigns         |
| GET    | `/api/email/campaigns/:id`       | Get campaign by ID        |
| POST   | `/api/email/campaigns`           | Create new campaign       |
| PATCH  | `/api/email/campaigns/:id`       | Update campaign           |
| GET    | `/api/email/campaigns/:id/stats` | Get campaign statistics   |

### AI Services API

| Method | Endpoint                         | Description               |
| ------ | -------------------------------- | ------------------------- |
| POST   | `/api/ai/improve-email`          | Enhance email content with AI |
| POST   | `/api/ai/segment/persona`        | Generate AI persona for segment |
| POST   | `/api/ai/segment/strategy`       | Generate AI marketing strategy |

### Early Warning API

| Method | Endpoint                         | Description               |
| ------ | -------------------------------- | ------------------------- |
| GET    | `/api/early-warning`             | Get high-risk customers   |
| POST   | `/api/early-warning/send`        | Send intervention email   |

**Total:** 17 API endpoints

For complete API documentation with request/response examples, see [docs/API_REFERENCE.md](./docs/API_REFERENCE.md)

### Example Responses

**GET /api/segments**

```json
{
  "status": "success",
  "data": [
    {
      "id": "premium-loyalist",
      "name": "Premium Loyalist",
      "description": "Premium Loyalist",
      "customerCount": 239,
      "avgRecency": 303,
      "avgFrequency": 4,
      "avgMonetary": 254386820
    }
  ]
}
```

**GET /api/email/templates**

```json
{
  "status": "success",
  "data": [
    {
      "templateId": "template_1764437250767",
      "templateName": "Welcome Email - Premium Loyalist",
      "subject": "Terima kasih atas kesetiaan Anda!",
      "body": "<h1>Halo {{customer_name}},</h1><p>...",
      "segmentId": "premium-loyalist",
      "status": "active",
      "createdAt": "2025-11-29T17:27:31.310004",
      "tags": ["welcome", "premium", "discount"]
    }
  ],
  "count": 1
}
```

---

## ⚠️ Early Warning System

### Overview

The Early Warning System identifies customers at high risk of churn (stopping purchases) using a **risk scoring algorithm** based on RFM metrics.

### Risk Score Calculation

```
risk_score = recency_score + frequency_score

recency_score:
  > 365 days = 100 (Critical)
  > 180 days = 80  (High)
  > 90 days  = 60  (Medium)
  > 30 days  = 40  (Low)
  < 30 days  = 20  (Minimal)

frequency_score:
  <= 1 purchase = 20
  <= 3 purchases = 10
  4+ purchases = 0

Total range: 0-120
```

### Risk Levels

| Score | Level | Required Action |
|-------|-------|----------------|
| 100-120 | 🔴 Critical | Urgent win-back campaign (30% discount) |
| 80-99 | 🟠 High | Aggressive re-engagement (20% discount) |
| 60-79 | 🟡 Medium | Gentle reminder (15% discount) |
| 40-59 | 🟢 Low | Monitor closely |
| < 40 | ⚪ Minimal | Active customers |

### Usage

**1. View high-risk customers:**
```bash
GET /api/early-warning?threshold=70&segment=Sleeping%20Regulars&page=1&limit=20
```

**2. Send intervention email:**
```bash
POST /api/early-warning/send
{
  "customer_id": "C00123",
  "email": "john@example.com"
}
```

**3. Expected results:**
- 10-15% win-back rate
- 15-20% email open rate
- 3-5% conversion to purchase

For complete Early Warning System documentation, see [docs/EARLY_WARNING_SYSTEM.md](./docs/EARLY_WARNING_SYSTEM.md)

---

## 🧪 Testing

### Test Backend API

```bash
# Get all segments
curl http://localhost:4000/api/segments

# Get specific segment customers
curl "http://localhost:4000/api/segments/Premium%20Loyalist/customers"

# Get email templates
curl http://localhost:4000/api/email/templates

# Create email template
curl -X POST http://localhost:4000/api/email/templates \
  -H "Content-Type: application/json" \
  -d '{
    "template_name": "Welcome Email - Premium Loyalist",
    "subject": "Terima kasih {{customer_name}}!",
    "body": "<h1>Halo {{customer_name}}</h1><p>Selamat datang di program loyalitas kami!</p>",
    "segment_id": "premium-loyalist",
    "status": "active",
    "created_by": "admin",
    "tags": ["welcome", "premium"]
  }'
```

### Test with Postman

Import the API collection and test all 17 endpoints. See [docs/API_REFERENCE.md](./docs/API_REFERENCE.md) for detailed examples.

---

## 📧 Email CMS Features

### Template Management

- Create, edit, and delete email templates
- Support for HTML content with variable substitution
- Filter templates by status (draft, active, archived)
- Tag-based organization
- Target specific customer segments

### Variable Substitution

Email templates support personalization variables:

- `{{customer_name}}` - Customer name
- `{{segment_name}}` - Segment name (Premium Loyalist, Rising Stars, dll)
- `{{recency}}` - Days since last purchase
- `{{frequency}}` - Purchase frequency count
- `{{monetary}}` - Total purchase value

### Campaign Management

- Create campaigns from templates
- Schedule campaign sends
- Track campaign metrics:
  - Total sent & delivered
  - Open rate & click rate
  - Delivery statistics
- Filter campaigns by status (draft, scheduled, sending, sent)

### Example Use Cases

1. **Welcome Campaign**: Send welcome emails to new customers in Rising Stars segment
2. **Retention Campaign**: Re-engage Sleeping Regulars with personalized offers
3. **Loyalty Rewards**: Thank Premium Loyalists with exclusive discounts
4. **Win-back Campaign**: Target Price-Sensitive One-Timers with promotional codes

For detailed Email CMS documentation, see [EMAIL_CMS_DOCUMENTATION.md](./EMAIL_CMS_DOCUMENTATION.md)

---

## 🔧 Configuration

### Backend (`insight-backend/.env`)

```env
# Konfigurasi Server
PORT=4000
NODE_ENV=development

# Konfigurasi Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key
SUPABASE_DB_URL=postgresql://postgres:password@db.your-project.supabase.co:5432/postgres

# Google Gemini AI API
GOOGLE_API_KEY=your-google-gemini-api-key

# CORS (Opsional - default allow all origins di dev)
# CORS_ORIGIN=http://localhost:5173
```

**Mendapatkan API Keys:**
- **Supabase**: [supabase.com](https://supabase.com) → Buat Project → Settings → API
- **Google Gemini**: [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

### Frontend (`insight-frontend/.env`)

```env
# Konfigurasi API
VITE_API_URL=http://localhost:4000

# Environment
VITE_ENV=development
```

---

### Environment Variables ML Service

File: `ml-service/.env`

```env
# Koneksi Database Supabase
SUPABASE_DB_URL=postgresql://postgres:password@db.your-project.supabase.co:5432/postgres
```

## 📊 Data Flow

```
┌─────────────┐      ┌──────────────┐      ┌────────────┐
│  Frontend   │─────→│   Backend    │─────→│ Supabase   │
│  (React)    │      │ (Express.js) │      │ (REST API) │
└─────────────┘      └──────────────┘      └────────────┘
   Port 5173            Port 4000         PostgreSQL DB
```

1. Frontend requests data from Backend API
2. Backend fetches from Supabase via REST API
3. Data transformed through Models (Segment, Customer)
4. JSON response sent to Frontend
5. Frontend displays segmentation analytics

---

## 📚 Documentation

Full documentation is available in `/docs`:

| Document | Description |
|----------|-------------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Complete system architecture, patterns, best practices |
| [docs/ML_SERVICE.md](./docs/ML_SERVICE.md) | ML pipeline, RFM methodology, K-Means clustering |
| [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Production deployment guide (Vercel, Railway, VPS) |
| [docs/EARLY_WARNING_SYSTEM.md](./docs/EARLY_WARNING_SYSTEM.md) | Early Warning System, risk scoring, intervention |
| [docs/API_REFERENCE.md](./docs/API_REFERENCE.md) | Complete API documentation (17 endpoints) |
| [docs/DATABASE.md](./docs/DATABASE.md) | Database schema, ERD, query examples |
| [docs/EMAIL_CMS_GUIDE.md](./docs/EMAIL_CMS_GUIDE.md) | Email CMS user guide, AI integration |
| [docs/EMAIL_TEMPLATES_CREATED.md](./docs/EMAIL_TEMPLATES_CREATED.md) | Pre-built template documentation |
| [docs/TEMPLATES_QUICK_REF.md](./docs/TEMPLATES_QUICK_REF.md) | Quick reference for templates |

---

## 🚀 Production Deployment

Ready to deploy to production? See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for a complete guide.

**Deployment Options:**

1. **Vercel** (Recommended for frontend & backend)
- One-click deployment
- Automatic SSL
- Global CDN

2. **Railway** (Great for full-stack)
- Easy setup
- Built-in database
- Auto-scaling

3. **VPS** (DigitalOcean, AWS EC2)
- Full control
- Custom configuration
- PM2 + Nginx setup

**Pre-Deployment Checklist:**
- [ ] Set production environment variables
- [ ] Run database migrations
- [ ] Test all API endpoints
- [ ] Build frontend (`npm run build`)
- [ ] Configure CORS for production domain
- [ ] Setup SSL certificate
- [ ] Configure monitoring & logging
- [ ] Schedule ML pipeline (cron/GitHub Actions)

## 🤝 Contributing

This is a capstone project. For collaboration:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📝 License

This project is created for educational purposes as part of Asah 2025 capstone project.

---

## 👤 Authors

| Name                  | Role                                        |
| --------------------- | ------------------------------------------- |
| **T. Sofia Chairani** | Business Intelligence, Full-Stack Developer |
| **Arbaz Ferdiansah** | Data Analysis, Data Scientist |
| **Muhammad Zaky Ramadhan** | Data Analysis, Full-Stack Developer |

---

## 🎓 Project Info

- **Program**: Asah 2025 Capstone Project
- **Year**: 2025
- **Repository**: [github.com/t-sofiachairani/iNsight](https://github.com/t-sofiachairani/iNsight)
- - **Tech Stack**: React, Node.js, Python, PostgreSQL, Google Gemini AI
- **Documentation**: Full documentation is available in `/docs`:

---

<p align="center">Made with ❤️ for iPhone Retailers</p>
