# 🏗️ iNsight - Clean Architecture Documentation

> Customer Analytics & Email Marketing Platform

## 📁 Project Structure

```
iNsight/
├── docs/                          # 📚 Documentation files
│   ├── AI_IMPROVEMENT_FIXED.md
│   ├── EMAIL_CMS_*.md
│   ├── FIX_API_KEY.md
│   └── TEMPLATES_QUICK_REF.md
│
├── scripts/                       # 🔧 Utility scripts
│   └── create-templates.js       # Script to seed email templates
│
├── tests/                         # 🧪 Test files
│   ├── test-ai-improve.js
│   ├── test-email-cms.sh
│   └── check-backend.sh
│
├── insight-backend/              # 🖥️ Backend API Server
│   ├── src/
│   │   ├── config/               # Configuration files
│   │   │   └── db.js            # Supabase database connection
│   │   │
│   │   ├── controllers/          # Route controllers
│   │   │   ├── earlyWarningController.js
│   │   │   ├── emailController.js
│   │   │   └── segmentationController.js
│   │   │
│   │   ├── services/             # Business logic layer
│   │   │   ├── earlyWarningService.js
│   │   │   ├── emailService.js
│   │   │   └── segmentationService.js
│   │   │
│   │   ├── models/               # Data models
│   │   │   ├── Customer.js
│   │   │   ├── EmailCampaign.js
│   │   │   ├── EmailTemplate.js
│   │   │   ├── Segment.js
│   │   │   └── index.js         # Model exports
│   │   │
│   │   ├── routes/               # API routes
│   │   │   ├── ai.js            # AI improvement endpoints
│   │   │   ├── earlyWarningRoutes.js
│   │   │   ├── emailRoutes.js
│   │   │   └── segmentationRoutes.js
│   │   │
│   │   ├── middleware/           # Express middleware
│   │   │   ├── errorHandler.js
│   │   │   └── index.js
│   │   │
│   │   ├── libs/                 # External libraries/integrations
│   │   │   └── gemini.js        # Google Gemini AI integration
│   │   │
│   │   ├── app.js                # Express app configuration
│   │   └── server.js             # Server entry point
│   │
│   ├── .env                      # Environment variables
│   └── package.json              # Dependencies
│
├── insight-frontend/             # 🎨 React Frontend
│   ├── src/
│   │   ├── components/           # React components
│   │   │   ├── layout/          # Layout components
│   │   │   │   ├── Header.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   │
│   │   │   ├── segmentation/    # Segmentation feature
│   │   │   │   ├── SegmentationPage.jsx
│   │   │   │   ├── SegmentList.jsx
│   │   │   │   ├── SegmentDetail.jsx
│   │   │   │   ├── AICard.jsx
│   │   │   │   └── hooks/
│   │   │   │       └── useSegmentation.js
│   │   │   │
│   │   │   ├── email/           # Email CMS feature
│   │   │   │   └── EmailCMSPage.jsx
│   │   │   │
│   │   │   └── early-warning/   # Early Warning System
│   │   │       ├── EarlyWarningPage.jsx
│   │   │       ├── RiskTable.jsx
│   │   │       ├── StatHeader.jsx
│   │   │       └── hooks/
│   │   │           └── useEarlyWarning.js
│   │   │
│   │   ├── api/                  # API client functions
│   │   │   ├── earlyWarningApi.js
│   │   │   ├── emailApi.js
│   │   │   └── segmentApi.js
│   │   │
│   │   ├── libs/                 # External libraries
│   │   │   └── axios.js         # Axios instance configuration
│   │   │
│   │   ├── constants/            # App constants
│   │   │   ├── config.js        # API endpoints, app config
│   │   │   └── segments.js      # Segment definitions
│   │   │
│   │   ├── utils/                # Helper functions
│   │   │   └── helpers.js       # Format, date, currency helpers
│   │   │
│   │   ├── styles/               # Global styles
│   │   │   └── tailwind-preset.js
│   │   │
│   │   ├── App.jsx               # Main App component
│   │   ├── main.jsx              # React entry point
│   │   └── index.css             # Global CSS
│   │
│   ├── public/                   # Static assets
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── eslint.config.js
│
├── ml-service/                   # 🤖 Machine Learning Service
│   ├── rfm_pipeline.py          # RFM segmentation pipeline
│   └── requirements.txt         # Python dependencies
│
├── .gitignore
└── README.md                     # Project documentation

```

---

## 🏛️ Architecture Pattern

### Backend: **Layered Architecture (MVC + Service Layer)**

```
Request → Routes → Controllers → Services → Models → Database
                     ↓
                 Middleware
```

**Layers:**

1. **Routes**: Define API endpoints and map to controllers
2. **Controllers**: Handle HTTP requests/responses
3. **Services**: Business logic and data processing
4. **Models**: Data structure and validation
5. **Config**: Database and external service connections

**Benefits:**

- ✅ Clear separation of concerns
- ✅ Easy to test each layer independently
- ✅ Scalable and maintainable

---

### Frontend: **Feature-Based Architecture**

```
App.jsx
  ├── Layout Components (Header, Sidebar)
  └── Feature Modules
        ├── Segmentation
        ├── Email CMS
        └── Early Warning
```

**Structure:**

- **Components by Feature**: Each feature has its own folder
- **Shared Components**: Layout components used across features
- **Custom Hooks**: Business logic separated from UI
- **API Layer**: Centralized API calls
- **Utils & Constants**: Reusable helpers and configuration

**Benefits:**

- ✅ Feature isolation and modularity
- ✅ Easy to add/remove features
- ✅ Code reusability

---

## 🔄 Data Flow

### 1. Segmentation Flow

```
ML Service (Python) → Database (Supabase)
         ↓
Backend API → Frontend
         ↓
User Interface
```

### 2. Email CMS Flow

```
User Action → Frontend
      ↓
   API Call → Backend
      ↓
   Gemini AI (if AI improvement)
      ↓
   Database → Response
```

### 3. Early Warning Flow

```
Database (RFM Analysis) → Backend Service
            ↓
       API Response → Frontend
            ↓
    Risk Visualization
```

---

## 📦 Key Technologies

### Backend

- **Runtime**: Node.js v22.21.1
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **AI**: Google Gemini API (gemini-2.5-flash)
- **ORM**: Direct SQL queries via Supabase client

### Frontend

- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **State Management**: React Hooks (useState, useEffect)

### ML Service

- **Language**: Python 3.x
- **Libraries**: pandas, scikit-learn, SQLAlchemy
- **Algorithm**: K-Means clustering for RFM segmentation

---

## 🗃️ Database Schema

### Tables

1. **customers** - Customer master data
2. **transactions** - Transaction history
3. **segments** - RFM segment definitions
4. **customer_segments** - Customer-segment mapping
5. **email_templates** - Email templates for campaigns
6. **email_campaigns** - Campaign tracking

---

## 🚀 API Endpoints

### Segmentation

- `GET /api/segmentation/segments` - Get all segments with customer count
- `POST /api/segmentation/ai-summary` - Get AI-generated segment insights

### Email

- `GET /api/email/templates` - Get all email templates
- `POST /api/email/templates` - Create new template
- `PUT /api/email/templates/:id` - Update template
- `DELETE /api/email/templates/:id` - Delete template

### AI

- `POST /api/ai/improve-email` - Improve email content with AI

### Early Warning

- `GET /api/early-warning/customers` - Get at-risk customers
- `GET /api/early-warning/stats` - Get risk statistics

---

## 🔐 Environment Variables

### Backend (.env)

```env
PORT=4000
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=xxx
SUPABASE_DB_URL=postgresql://xxx
GOOGLE_API_KEY=xxx
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:4000
```

---

## 📝 Naming Conventions

### Backend

- **Files**: camelCase (e.g., `emailController.js`)
- **Classes**: PascalCase (e.g., `EmailTemplate`)
- **Functions**: camelCase (e.g., `getAllTemplates`)
- **Routes**: kebab-case (e.g., `/early-warning/customers`)

### Frontend

- **Components**: PascalCase (e.g., `EmailCMSPage.jsx`)
- **Hooks**: camelCase with 'use' prefix (e.g., `useSegmentation.js`)
- **Utils**: camelCase (e.g., `helpers.js`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)

### General

- **Folders**: kebab-case (e.g., `early-warning/`)
- **Config Files**: kebab-case (e.g., `tailwind.config.js`)

---

## 🧪 Testing Strategy

### Location: `/tests` folder

**Files:**

- `test-ai-improve.js` - Test AI improvement endpoint
- `test-email-cms.sh` - Test email CMS functionality
- `check-backend.sh` - Health check for backend server

### Running Tests

```bash
# Check backend health
./tests/check-backend.sh

# Test AI endpoint
node tests/test-ai-improve.js

# Test Email CMS
./tests/test-email-cms.sh
```

---

## 📚 Scripts

### Location: `/scripts` folder

**Files:**

- `create-templates.js` - Seed database with email templates

### Running Scripts

```bash
# Create initial email templates
node scripts/create-templates.js
```

---

## 🎯 Best Practices

### Backend

1. ✅ Use async/await for asynchronous operations
2. ✅ Implement error handling middleware
3. ✅ Validate input data in controllers
4. ✅ Keep business logic in service layer
5. ✅ Use environment variables for sensitive data

### Frontend

1. ✅ Use custom hooks for reusable logic
2. ✅ Separate API calls from components
3. ✅ Use constants for magic strings/numbers
4. ✅ Implement loading and error states
5. ✅ Follow component composition pattern

### General

1. ✅ Write self-documenting code
2. ✅ Keep functions small and focused
3. ✅ Use meaningful variable names
4. ✅ Follow DRY (Don't Repeat Yourself) principle
5. ✅ Comment complex logic only

---

## 🔄 Development Workflow

### Backend Development

```bash
cd insight-backend
npm install
npm start              # Start on port 4000
```

### Frontend Development

```bash
cd insight-frontend
npm install
npm run dev           # Start on port 5173
```

### ML Service

```bash
cd ml-service
pip install -r requirements.txt
python rfm_pipeline.py
```

---

## 🚀 Deployment Checklist

### Backend

- [ ] Set production environment variables
- [ ] Enable CORS for production domain
- [ ] Set up error logging service
- [ ] Configure rate limiting
- [ ] Use production database

### Frontend

- [ ] Build production bundle: `npm run build`
- [ ] Set production API URL
- [ ] Enable asset optimization
- [ ] Configure CDN for static files

### ML Service

- [ ] Schedule cron job for RFM pipeline
- [ ] Set up monitoring for pipeline execution
- [ ] Configure database connection pooling

---

## 📊 Performance Considerations

### Backend

- Use database indexes for frequently queried fields
- Implement caching for static data
- Optimize SQL queries (avoid N+1 queries)
- Use connection pooling for database

### Frontend

- Lazy load routes with React.lazy()
- Implement virtual scrolling for long lists
- Optimize bundle size with code splitting
- Use React.memo for expensive components

---

## 🔒 Security

### Backend

- ✅ Validate all user inputs
- ✅ Use parameterized queries (prevent SQL injection)
- ✅ Implement rate limiting
- ✅ Keep API keys in environment variables
- ✅ Enable CORS only for trusted domains

### Frontend

- ✅ Sanitize user input before display
- ✅ Use HTTPS in production
- ✅ Don't store sensitive data in localStorage
- ✅ Implement proper error messages (no stack traces)

---

## 📖 Documentation

### Code Documentation

- Use JSDoc comments for functions
- Document complex algorithms
- Keep README.md updated
- Document API changes

### External Documentation

- `/docs` folder contains all markdown docs
- API documentation: Postman collection (to be added)
- Database schema: ERD diagram (to be added)

---

## 🎓 Learning Resources

### Backend

- Express.js: https://expressjs.com/
- Supabase: https://supabase.com/docs
- Google Gemini API: https://ai.google.dev/docs

### Frontend

- React: https://react.dev/
- Vite: https://vitejs.dev/
- Tailwind CSS: https://tailwindcss.com/docs

---

## 👥 Contributing

### Code Style

- Follow existing patterns in codebase
- Use ESLint for JavaScript/React
- Format code before commit
- Write descriptive commit messages

### Git Workflow

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Commit with meaningful message
5. Push and create pull request

---

## 📞 Support

For issues or questions:

- Check `/docs` folder for detailed documentation
- Review code comments in source files
- Check API endpoint responses for error messages

---

**Version**: 1.0.0  
**Last Updated**: December 9, 2025  
**Status**: ✅ Production Ready

---

_Built with ❤️ using modern web technologies_
