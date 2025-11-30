# Email CMS Documentation

## Overview

Email CMS adalah fitur untuk mengelola email marketing campaigns yang terintegrasi dengan customer segmentation. Fitur ini memungkinkan:

- ✅ Membuat dan mengelola email templates
- ✅ Personalisasi email berdasarkan segmen pelanggan
- ✅ Membuat dan menjalankan email campaigns
- ✅ Tracking metrics (sent, opened, clicked)
- ✅ Scheduling email campaigns

---

## Database Schema

### 1. email_templates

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

- `template_id`: Unique identifier untuk template
- `template_name`: Nama template (misal: "Welcome Email - Premium Loyalist")
- `subject`: Subject email dengan support variable `{{customer_name}}`
- `body`: HTML body email dengan support variables
- `segment_id`: Target segment (premium-loyalist, rising-stars, etc.)
- `status`: `draft`, `active`, atau `archived`
- `tags`: Array of tags untuk kategorisasi

### 2. email_campaigns

Menyimpan campaign yang sudah dibuat dan statistiknya.

```sql
CREATE TABLE email_campaigns (
    campaign_id VARCHAR(50) PRIMARY KEY,
    campaign_name VARCHAR(255) NOT NULL,
    template_id VARCHAR(50) REFERENCES email_templates(template_id),
    segment_id VARCHAR(50),
    status VARCHAR(20) DEFAULT 'draft',
    scheduled_at TIMESTAMP,
    sent_at TIMESTAMP,
    total_recipients INT DEFAULT 0,
    total_sent INT DEFAULT 0,
    total_opened INT DEFAULT 0,
    total_clicked INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

**Status Values:**

- `draft`: Campaign belum siap dikirim
- `scheduled`: Sudah dijadwalkan untuk dikirim
- `sending`: Sedang dalam proses pengiriman
- `sent`: Sudah dikirim semua
- `cancelled`: Campaign dibatalkan

### 3. email_logs

Tracking detail pengiriman email per customer.

```sql
CREATE TABLE email_logs (
    log_id SERIAL PRIMARY KEY,
    campaign_id VARCHAR(50) REFERENCES email_campaigns(campaign_id),
    customer_id VARCHAR(50) REFERENCES customers(customer_id),
    status VARCHAR(20),
    sent_at TIMESTAMP,
    opened_at TIMESTAMP,
    clicked_at TIMESTAMP,
    error_message TEXT
)
```

---

## API Endpoints

### Email Templates

#### 1. Get All Templates

```http
GET /api/email/templates
```

**Query Parameters:**

- `status` (optional): Filter by status (`draft`, `active`, `archived`)
- `segment_id` (optional): Filter by segment

**Response:**

```json
{
  "status": "success",
  "data": [
    {
      "templateId": "template_1764437250767",
      "templateName": "Welcome Email - Premium Loyalist",
      "subject": "Terima kasih atas kesetiaan Anda!",
      "body": "<h1>Halo {{customer_name}},</h1>...",
      "segmentId": "premium-loyalist",
      "status": "active",
      "createdAt": "2025-11-29T17:27:31.310004",
      "updatedAt": "2025-11-29T17:27:31.310004",
      "createdBy": "admin",
      "tags": ["welcome", "premium", "discount"]
    }
  ],
  "count": 1,
  "timestamp": "2025-11-29T17:27:31.504Z"
}
```

#### 2. Get Template by ID

```http
GET /api/email/templates/:id
```

#### 3. Create New Template

```http
POST /api/email/templates
```

**Request Body:**

```json
{
  "template_name": "Welcome Email - Premium Loyalist",
  "subject": "Terima kasih atas kesetiaan Anda!",
  "body": "<h1>Halo {{customer_name}},</h1><p>Terima kasih telah menjadi pelanggan setia kami.</p>",
  "segment_id": "premium-loyalist",
  "status": "active",
  "created_by": "admin",
  "tags": ["welcome", "premium"]
}
```

**Response:**

```json
{
  "status": "success",
  "data": { ...template },
  "message": "Template created successfully"
}
```

#### 4. Update Template

```http
PATCH /api/email/templates/:id
```

**Request Body:**

```json
{
  "subject": "Updated subject",
  "status": "archived"
}
```

#### 5. Delete Template

```http
DELETE /api/email/templates/:id
```

---

### Email Campaigns

#### 1. Get All Campaigns

```http
GET /api/email/campaigns
```

**Query Parameters:**

- `status` (optional): Filter by status

**Response:**

```json
{
  "status": "success",
  "data": [
    {
      "campaignId": "campaign_1764437250768",
      "campaignName": "Welcome Campaign - December",
      "templateId": "template_1764437250767",
      "segmentId": "premium-loyalist",
      "status": "sent",
      "scheduledAt": "2025-12-01T09:00:00Z",
      "sentAt": "2025-12-01T09:00:15Z",
      "totalRecipients": 239,
      "totalSent": 239,
      "totalOpened": 180,
      "totalClicked": 95,
      "openRate": 75.31,
      "clickRate": 39.75,
      "createdAt": "2025-11-29T17:27:31.310004",
      "updatedAt": "2025-12-01T09:05:00Z"
    }
  ],
  "count": 1
}
```

#### 2. Get Campaign by ID

```http
GET /api/email/campaigns/:id
```

#### 3. Create Campaign

```http
POST /api/email/campaigns
```

**Request Body:**

```json
{
  "campaign_name": "Welcome Campaign - December",
  "template_id": "template_1764437250767",
  "segment_id": "premium-loyalist",
  "status": "scheduled",
  "scheduled_at": "2025-12-01T09:00:00Z"
}
```

#### 4. Update Campaign

```http
PATCH /api/email/campaigns/:id
```

#### 5. Get Campaign Statistics

```http
GET /api/email/campaigns/:id/stats
```

**Response:**

```json
{
  "status": "success",
  "data": {
    ...campaign,
    "details": {
      "delivered": 239,
      "bounced": 0,
      "failed": 0,
      "opened": 180,
      "clicked": 95
    }
  }
}
```

---

## Email Template Variables

Template mendukung personalisasi dengan variables:

| Variable             | Description              | Example            |
| -------------------- | ------------------------ | ------------------ |
| `{{customer_name}}`  | Nama customer            | "John Doe"         |
| `{{customer_email}}` | Email customer           | "john@example.com" |
| `{{segment_name}}`   | Nama segment             | "Premium Loyalist" |
| `{{recency}}`        | Days since last purchase | "27"               |
| `{{frequency}}`      | Total purchases          | "5"                |
| `{{monetary}}`       | Total spending           | "410,150,000"      |

**Example Template:**

```html
<h1>Halo {{customer_name}},</h1>

<p>
  Terima kasih telah menjadi bagian dari segmen
  <strong>{{segment_name}}</strong>.
</p>

<p>
  Kami melihat Anda telah berbelanja <strong>{{frequency}}</strong> kali dengan
  total <strong>Rp {{monetary}}</strong>. Luar biasa!
</p>

<p>Sebagai apresiasi, dapatkan diskon 20% untuk pembelian berikutnya.</p>

<p>Kode promo: <strong>LOYALIST20</strong></p>

<p>Salam hangat,<br />Tim iNsight</p>
```

---

## Use Cases

### 1. Welcome Email untuk New Customers

```json
{
  "template_name": "Welcome Email - Rising Stars",
  "subject": "Selamat datang di komunitas iPhone enthusiast!",
  "segment_id": "rising-stars",
  "status": "active"
}
```

### 2. Retention Email untuk At-Risk Customers

```json
{
  "template_name": "Re-engagement - Sleeping Regulars",
  "subject": "Kami merindukanmu! Dapatkan diskon spesial",
  "segment_id": "sleeping-regulars",
  "status": "active"
}
```

### 3. Exclusive Offer untuk Premium Loyalist

```json
{
  "template_name": "VIP Access - Premium Loyalist",
  "subject": "Akses eksklusif produk terbaru untuk Anda",
  "segment_id": "premium-loyalist",
  "status": "active"
}
```

### 4. Churn Prevention untuk Price-Sensitive

```json
{
  "template_name": "Special Discount - Price Sensitive",
  "subject": "Penawaran terbaik khusus untuk Anda!",
  "segment_id": "price-sensitive-one-timers",
  "status": "active"
}
```

---

## Testing with cURL

### Create Template

```bash
curl -X POST http://localhost:4000/api/email/templates \
  -H "Content-Type: application/json" \
  -d '{
    "template_name": "Welcome Email - Premium Loyalist",
    "subject": "Terima kasih atas kesetiaan Anda!",
    "body": "<h1>Halo {{customer_name}},</h1><p>Terima kasih!</p>",
    "segment_id": "premium-loyalist",
    "status": "active",
    "created_by": "admin",
    "tags": ["welcome", "premium"]
  }'
```

### Get All Templates

```bash
curl http://localhost:4000/api/email/templates
```

### Get Templates by Segment

```bash
curl "http://localhost:4000/api/email/templates?segment_id=premium-loyalist"
```

### Update Template

```bash
curl -X PATCH http://localhost:4000/api/email/templates/template_123 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "archived"
  }'
```

### Create Campaign

```bash
curl -X POST http://localhost:4000/api/email/campaigns \
  -H "Content-Type: application/json" \
  -d '{
    "campaign_name": "December Welcome Campaign",
    "template_id": "template_123",
    "segment_id": "premium-loyalist",
    "status": "scheduled",
    "scheduled_at": "2025-12-01T09:00:00Z"
  }'
```

---

## Frontend Integration

### React Component Example

```jsx
// src/components/email/TemplateEditor.jsx
import { useState } from "react";
import axios from "axios";

function TemplateEditor() {
  const [template, setTemplate] = useState({
    template_name: "",
    subject: "",
    body: "",
    segment_id: "",
    status: "draft",
    tags: [],
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        "http://localhost:4000/api/email/templates",
        template
      );

      console.log("Template created:", response.data);
      alert("Template berhasil dibuat!");
    } catch (error) {
      console.error("Error:", error);
      alert("Gagal membuat template");
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Template Name"
        value={template.template_name}
        onChange={(e) =>
          setTemplate({ ...template, template_name: e.target.value })
        }
      />
      {/* ... more fields */}
      <button type="submit">Create Template</button>
    </form>
  );
}
```

---

## Best Practices

### 1. Template Design

- ✅ Use responsive HTML design
- ✅ Keep subject line under 50 characters
- ✅ Include clear call-to-action
- ✅ Test email rendering across email clients

### 2. Personalization

- ✅ Always use `{{customer_name}}` untuk greeting
- ✅ Reference segment-specific benefits
- ✅ Include relevant product recommendations

### 3. Campaign Strategy

- ✅ Segment email by customer behavior
- ✅ Schedule emails at optimal times (9-11 AM)
- ✅ A/B test subject lines
- ✅ Monitor open/click rates

### 4. Compliance

- ✅ Include unsubscribe link
- ✅ Add company address
- ✅ Honor unsubscribe requests immediately
- ✅ Follow CAN-SPAM Act guidelines

---

## Future Enhancements

- [ ] A/B Testing for templates
- [ ] Visual template builder (drag-and-drop)
- [ ] Email preview across devices
- [ ] Advanced analytics dashboard
- [ ] Automated workflow triggers
- [ ] Integration with email service providers (SendGrid, Mailgun)
- [ ] SMS campaign support
- [ ] WhatsApp campaign support

---

## Troubleshooting

### Issue: Template not saving

**Solution:** Check that all required fields are filled (template_name, subject, body)

### Issue: Campaign not sending

**Solution:** Verify template_id exists and campaign status is 'scheduled'

### Issue: Variables not rendering

**Solution:** Ensure variables use double curly braces: `{{variable_name}}`

---

## Support

For questions or issues:

- Check API response error messages
- Review backend logs: `/tmp/backend.log`
- Verify database connections
- Test with cURL first before frontend integration

---

**Created:** 2025-11-29  
**Version:** 1.0  
**Last Updated:** 2025-11-29
