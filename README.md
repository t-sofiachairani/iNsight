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
- **Supabase Account** (free tier)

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

Create `.env` file:

```env
PORT=4000
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_anon_key
SUPABASE_DB_URL=your_supabase_db_connection_string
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
npm run dev
```

Frontend will run on: **http://localhost:5173**

### 4️⃣ Setup ML Service (Optional)

```bash
cd ../ml-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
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

   - Go to Project Settings → API
   - Copy `URL` and `anon public` key
   - Go to Database → Connection String
   - Copy PostgreSQL connection string

3. **Update `.env`**
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your-anon-key
   SUPABASE_DB_URL=postgresql://postgres:password@db.your-project.supabase.co:5432/postgres
   ```

### Database Schema

Tables already created:

- `customers` (50,000 rows)
- `products` (12 rows)
- `transactions` (100,000 rows)
- `transaction_details` (200,000 rows)
- `rfm_features` (41,143 rows)
- `segments` (4 rows)
- `customer_segments` (41,143 rows)

**Total: 432,302 rows**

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
| GET    | `/api/segments`                 | Get all segments with statistics |
| GET    | `/api/segments/:name/customers` | Get customers by segment         |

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

### Example Response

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

Import the provided collection and test all endpoints.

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
PORT=4000
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
SUPABASE_DB_URL=postgresql://postgres:password@db.your-project.supabase.co:5432/postgres
```

### Frontend (`insight-frontend/.env`)

```env
VITE_API_URL=http://localhost:4000
```

---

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

---

## 🎓 Project Info

- **Program**: Asah 2025 Capstone Project
- **Year**: 2025
- **Repository**: [github.com/t-sofiachairani/iNsight](https://github.com/t-sofiachairani/iNsight)

---

<p align="center">Made with ❤️ for iPhone Retailers</p>
