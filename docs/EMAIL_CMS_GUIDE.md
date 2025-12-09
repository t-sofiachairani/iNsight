# 📧 Email CMS - Complete Guide

> Comprehensive documentation for Email Content Management System with AI Integration

**Version**: 1.0.0  
**Last Updated**: December 9, 2025  
**Status**: ✅ Production Ready

---

## 📑 Table of Contents

1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [Features](#features)
4. [User Guide](#user-guide)
5. [API Documentation](#api-documentation)
6. [AI Integration](#ai-integration)
7. [Implementation Details](#implementation-details)
8. [Changelog](#changelog)

---

## 🎯 Overview

Email CMS adalah fitur untuk mengelola email marketing campaigns yang terintegrasi dengan customer segmentation. Fitur ini memungkinkan:

- ✅ Membuat dan mengelola email templates
- ✅ Personalisasi email berdasarkan segmen pelanggan
- ✅ AI-powered content improvement dengan Google Gemini
- ✅ Preview email dengan variable substitution
- ✅ CRUD operations untuk templates
- ✅ Target segment-specific templates

### Key Features

1. **Template Management** - Create, read, update, delete email templates
2. **Email Editor** - Rich text editor with variable support
3. **AI Content Improvement** - Enhance email content using Google Gemini AI
4. **Email Preview** - Preview email with sample data substitution
5. **Segment Targeting** - Associate templates with customer segments
6. **Notifications** - Real-time feedback for all operations

---

## 🗄️ Database Schema

### email_templates

Menyimpan template email yang dapat digunakan untuk berbagai campaign.

```sql
CREATE TABLE email_templates (
    template_id VARCHAR(50) PRIMARY KEY,
    template_name VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,
    segment_id VARCHAR(50),
    status VARCHAR(20) DEFAULT 'draft',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    tags TEXT[]
)
```

**Fields:**

- `template_id`: Unique identifier (format: template\_[timestamp])
- `template_name`: Display name for template
- `subject`: Email subject line (supports variables)
- `body`: Email content (supports variables)
- `segment_id`: Target customer segment
- `status`: Template status (draft, active, archived)
- `created_at`: Timestamp of creation
- `updated_at`: Timestamp of last update
- `created_by`: User who created the template
- `tags`: Categories/tags for filtering

### Supported Variables

Templates support these variables:

- `{Customer_Name}` - Customer's name
- `{Last_Purchase}` - Last purchase date
- `{Favorite_Product}` - Most purchased product
- `{Discount_Code}` - Promotional code
- `{Segment_Name}` - Customer segment name

---

## ✨ Features

### 1. Template Management (CRUD)

#### Load Templates

- Automatically fetches all email templates from backend on page load
- Displays templates grouped by segment
- Shows template name and status

#### Create Template

```
1. Click "Create New Template" button
2. Editor opens with blank fields
3. Fill in template details
4. Click Save
```

#### Update Template

```
1. Select template from list
2. Edit subject, content, or segment
3. Click Save to update
```

#### Delete Template

```
1. Hover over template card
2. Click trash icon
3. Confirm deletion
4. Template removed from database
```

### 2. Email Editor

**Components:**

- **Subject Line Editor**: Single-line input for email subject
- **Content Editor**: Multi-line textarea for email body
- **Segment Selector**: Dropdown to choose target segment
- **Variable Support**: Use `{Variable_Name}` format in content

**Supported Segments:**

- Premium Loyalist
- Rising Stars
- Sleeping Regulars
- Price-Sensitive One-Timers

### 3. AI Content Improvement 🤖

**Powered by Google Gemini AI (gemini-2.5-flash)**

Features:

- Context-aware content enhancement
- Maintains original intent and tone
- Optimizes for target segment
- Improves engagement and readability

**Usage:**

```
1. Write initial email content
2. Click "Improve with AI" button
3. Wait for AI processing (2-5 seconds)
4. Review improved content
5. Edit further if needed
6. Save template
```

**AI Prompt Context:**

- Target customer segment
- Current subject and content
- Marketing best practices
- Personalization variables

### 4. Email Preview 👁️

**Features:**

- Real-time preview modal
- Variable substitution with sample data
- Formatted display
- Mobile-responsive preview

**Preview Data:**

```javascript
{
  Customer_Name: "John Doe",
  Last_Purchase: "2 weeks ago",
  Favorite_Product: "iPhone 15 Pro Max",
  Discount_Code: "WELCOME20",
  Segment_Name: "[Selected Segment]"
}
```

### 5. Save Functionality 💾

**New Template:**

- Generates unique template_id
- Validates required fields
- Saves to database
- Refreshes template list

**Update Existing:**

- Preserves template_id
- Updates changed fields
- Updates timestamp
- Refreshes display

**Validation:**

- Template name required
- Subject line required
- Content required
- Segment selection required

### 6. Notifications System

**Types:**

- ✅ Success: Green notification with checkmark
- ❌ Error: Red notification with X icon
- ℹ️ Info: Blue notification with info icon

**Events:**

- Template saved successfully
- Template deleted successfully
- AI improvement completed
- Validation errors
- API errors

---

## 📖 User Guide

### Getting Started

1. **Prerequisites**

   - Backend server running on port 4000
   - Frontend server running on port 5173
   - Database connected (Supabase)
   - Google Gemini API key configured

2. **Access**
   - Navigate to Email CMS from sidebar
   - Page loads with existing templates

### Creating Your First Template

```
Step 1: Click "Create New Template"
Step 2: Enter template name (e.g., "Welcome Email - Premium Loyalist")
Step 3: Write subject line (e.g., "Welcome to Our VIP Club, {Customer_Name}!")
Step 4: Write email content with variables
Step 5: Select target segment from dropdown
Step 6: (Optional) Click "Improve with AI" for enhancement
Step 7: Click "Preview" to see how it looks
Step 8: Click "Save" to store template
```

### Using Variables

Variables are automatically replaced with customer data when emails are sent.

**Syntax:**

```
{Customer_Name}    → John Doe
{Last_Purchase}    → 2 weeks ago
{Favorite_Product} → iPhone 15 Pro Max
{Discount_Code}    → WELCOME20
```

**Example Template:**

```
Subject: Special Offer for {Customer_Name} - {Discount_Code} Inside!

Hi {Customer_Name},

We noticed you purchased {Favorite_Product} {Last_Purchase}.
As a valued {Segment_Name}, we have an exclusive offer just for you!

Use code {Discount_Code} for 20% off your next purchase.

Best regards,
The iNsight Team
```

### Editing Templates

1. Click template card in left sidebar
2. Template loads into editor
3. Make changes to any field
4. Click "Save" to update
5. Changes reflected immediately

### Deleting Templates

1. Hover over template card
2. Trash icon appears in top-right
3. Click trash icon
4. Confirm deletion in dialog
5. Template removed from list

### AI Improvement Tips

**Best Practices:**

- Start with basic content outline
- Include key information you want to convey
- Specify target audience in segment selector
- Let AI enhance language and structure
- Review and adjust AI suggestions
- Test with preview before saving

**When to Use AI:**

- Improving email tone and engagement
- Enhancing call-to-action clarity
- Optimizing subject lines
- Personalizing content for segments
- Fixing grammar and readability

---

## 🔌 API Documentation

### Endpoints

#### Get All Templates

```http
GET /api/email/templates
```

**Response:**

```json
{
  "status": "success",
  "data": [
    {
      "template_id": "template_1765250228259",
      "template_name": "Win-back Sleeping Regulars",
      "subject": "We Miss You! Come Back with Exclusive 20% Off",
      "body": "Hi {Customer_Name}...",
      "segment_id": "sleeping-regulars",
      "status": "active",
      "created_at": "2025-12-09T10:30:28.259Z"
    }
  ]
}
```

#### Create Template

```http
POST /api/email/templates
Content-Type: application/json

{
  "template_name": "Welcome Email",
  "subject": "Welcome {Customer_Name}!",
  "body": "Thank you for joining...",
  "segment_id": "premium-loyalist",
  "status": "active"
}
```

#### Update Template

```http
PUT /api/email/templates/:id
Content-Type: application/json

{
  "template_name": "Updated Name",
  "subject": "New Subject",
  "body": "Updated content...",
  "segment_id": "rising-stars"
}
```

#### Delete Template

```http
DELETE /api/email/templates/:id
```

#### AI Improve Email

```http
POST /api/ai/improve-email
Content-Type: application/json

{
  "subject": "Special Offer",
  "content": "We have great products for you.",
  "segment": "Premium Loyalist"
}
```

**Response:**

```json
{
  "status": "success",
  "data": {
    "improvedSubject": "Exclusive VIP Access: Premium Products Just for You!",
    "improvedContent": "Dear Valued Customer...",
    "suggestions": ["Consider adding urgency", "Personalize greeting"]
  }
}
```

---

## 🤖 AI Integration

### Google Gemini API

**Model:** gemini-2.5-flash

**Configuration:**

```javascript
// insight-backend/src/libs/gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});
```

### AI Prompt Structure

```
You are an expert email marketing copywriter for an iPhone retail company.

Improve the following email for ${segment} customers:

Subject: ${subject}
Content: ${content}

Requirements:
1. Maintain personalization variables: {Customer_Name}, {Last_Purchase}, etc.
2. Make it engaging and conversion-focused
3. Match the tone for ${segment}
4. Keep it concise and scannable
5. Include clear call-to-action

Respond in JSON format:
{
  "improvedSubject": "...",
  "improvedContent": "...",
  "suggestions": ["..."]
}
```

### Error Handling

**API Key Issues:**

- 403 Forbidden: API key leaked or invalid
- 429 Too Many Requests: Quota exceeded
- 404 Not Found: Model not available

**Solution:**

- Get new API key from https://aistudio.google.com/app/apikey
- Update `.env` file with new key
- Restart backend server

---

## 🛠️ Implementation Details

### Frontend Stack

- **Framework**: React 18
- **State Management**: React Hooks (useState, useEffect)
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Styling**: Tailwind CSS

### Backend Stack

- **Runtime**: Node.js 22
- **Framework**: Express.js
- **Database**: Supabase (PostgreSQL)
- **AI**: Google Gemini API

### Key Files

**Frontend:**

- `insight-frontend/src/components/email/EmailCMSPage.jsx` - Main component
- `insight-frontend/src/api/emailApi.js` - API client

**Backend:**

- `insight-backend/src/routes/emailRoutes.js` - Email endpoints
- `insight-backend/src/routes/ai.js` - AI improvement endpoint
- `insight-backend/src/services/emailService.js` - Business logic
- `insight-backend/src/controllers/emailController.js` - Request handlers

### Component Structure

```jsx
EmailCMSPage
├── Header (Title + Actions)
├── TemplateList (Sidebar)
│   ├── CreateButton
│   └── TemplateCard[]
├── EmailEditor (Main)
│   ├── SubjectInput
│   ├── ContentTextarea
│   ├── SegmentSelect
│   └── ActionButtons
│       ├── SaveButton
│       ├── PreviewButton
│       └── ImproveAIButton
└── PreviewModal
    ├── SubjectPreview
    ├── ContentPreview
    └── CloseButton
```

### State Management

```javascript
const [templates, setTemplates] = useState([]);
const [selectedTemplate, setSelectedTemplate] = useState(null);
const [templateName, setTemplateName] = useState("");
const [subject, setSubject] = useState("");
const [content, setContent] = useState("");
const [segmentId, setSegmentId] = useState("");
const [isLoading, setIsLoading] = useState(false);
const [showPreview, setShowPreview] = useState(false);
const [notification, setNotification] = useState(null);
```

---

## 📝 Changelog

### Version 1.0.0 (December 9, 2025)

#### ✅ Features Added

- Complete CRUD operations for email templates
- AI-powered content improvement with Google Gemini
- Email preview with variable substitution
- Segment-based template targeting
- Real-time notifications
- Loading states for all async operations
- Error handling with user-friendly messages

#### 🔧 Technical Implementation

- React hooks for state management
- Axios for API communication
- Tailwind CSS for responsive design
- Lucide icons for UI elements
- Google Gemini API integration
- Supabase PostgreSQL database

#### 🐛 Bug Fixes

- Fixed field name mapping (template_name vs name)
- Fixed API key error handling
- Fixed template refresh after save
- Fixed delete confirmation dialog
- Fixed preview modal variable substitution

#### 🎨 UI/UX Improvements

- Clean 3-column grid layout
- Segment color coding
- Hover effects on interactive elements
- Loading spinners for async operations
- Toast notifications for feedback
- Modal overlay for preview

#### 📚 Documentation

- Complete API documentation
- User guide with examples
- Implementation details
- AI integration guide
- Troubleshooting guide

---

## 🚀 Quick Reference

### Common Tasks

**Create Template:**

```
Click "Create New" → Fill fields → Save
```

**Edit Template:**

```
Select template → Modify → Save
```

**Delete Template:**

```
Hover on template → Click trash → Confirm
```

**Use AI:**

```
Write content → Click "Improve with AI" → Review → Save
```

**Preview Email:**

```
Fill content → Click "Preview" → View → Close
```

### Keyboard Shortcuts

- `Ctrl + S` - Save template (coming soon)
- `Esc` - Close preview modal
- `Tab` - Navigate between fields

### Tips & Best Practices

1. **Use clear template names** - Include segment and purpose
2. **Test with preview** - Always preview before saving
3. **Leverage variables** - Personalization increases engagement
4. **Use AI wisely** - Start with good base content
5. **Organize with segments** - Keep templates segment-specific

---

## 🆘 Troubleshooting

### Issue: AI improvement not working

**Solution:**

1. Check backend console for errors
2. Verify API key in `.env` file
3. Test API endpoint with curl
4. Check API quota limits

### Issue: Templates not loading

**Solution:**

1. Verify backend is running on port 4000
2. Check database connection
3. Inspect network tab in browser
4. Check CORS configuration

### Issue: Save fails

**Solution:**

1. Ensure all required fields are filled
2. Check template name is unique
3. Verify segment_id is valid
4. Check database permissions

---

## 📞 Support

For issues or questions:

- Check this documentation first
- Review backend logs for errors
- Test API endpoints with curl
- Check browser console for errors

---

**Status**: ✅ **Production Ready**  
**Last Updated**: December 9, 2025  
**Version**: 1.0.0

---

_Built with ❤️ using React, Express, and Google Gemini AI_
