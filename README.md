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
- **Email CMS**: pengelolaan email yang memungkinkan pembuatan, pengeditan, dan pengiriman konten email marketing secara terstruktur dan dapat dipersonalisasi sesuai strategi segmen pelanggan

Dibangun sebagai capstone project Asah 2025, iNsight didesain dengan arsitektur modern, clean, dan scalable.

---

## 🧪 Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, Vite 7, Tailwind CSS 4, Lucide React |
| **Backend** | Node.js 22, Express 4, ES Modules |
| **Database** | Supabase (PostgreSQL) - REST API |
| **Machine Learning** | Python 3.12, Pandas, NumPy, Scikit-Learn, PCA |
| **AI** | Gemini LLM (AI Agent) |
| **Tools** | Git, GitHub, Nodemon |

---

## 📁 Project Structure

```
iNsight/
├── insight-backend/          # Node.js Express API
│   ├── src/
│   │   ├── config/          # Database & config
│   │   ├── models/          # Data models (Segment, Customer)
│   │   ├── services/        # Business logic
│   │   ├── controllers/     # HTTP handlers
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Error handling
│   │   ├── app.js           # Express app
│   │   └── server.js        # Server entry
│   ├── .env                 # Environment variables
│   ├── package.json
│   └── nodemon.json
│
├── insight-frontend/        # React + Vite
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── api/            # API client
│   │   └── main.jsx        # Entry point
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── ml-service/             # Python ML Pipeline
│   ├── rfm_pipeline.py     # RFM calculation
│   └── requirements.txt    # Python dependencies
│
└── README.md               # This file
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

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/segments` | Get all segments with statistics |
| GET | `/api/segments/:name/customers` | Get customers by segment |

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

---

## 🧪 Testing

### Test Backend API

```bash
# Get all segments
curl http://localhost:4000/api/segments

# Get specific segment customers
curl "http://localhost:4000/api/segments/Premium%20Loyalist/customers"
```

### Test with Postman

Import the provided collection and test all endpoints.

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

| Name | Role |
|------|------|
| **T. Sofia Chairani** | Business Intelligence, Full-Stack Developer |

---

## 🎓 Project Info

- **Program**: Asah 2025 Capstone Project
- **Year**: 2025
- **Repository**: [github.com/t-sofiachairani/iNsight](https://github.com/t-sofiachairani/iNsight)

---

<p align="center">Made with ❤️ for iPhone Retailers</p>
