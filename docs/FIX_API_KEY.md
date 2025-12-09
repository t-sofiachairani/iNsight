# 🔑 FIX: Google Gemini API Key Issue

## ⚠️ Problem

**Current Error:**

```
[403 Forbidden] Your API key was reported as leaked.
Please use another API key.
```

**Root Cause:**
API key `AIzaSyCbeA5ZwqLQ0cPPJ7xSGO6_RJh8l483n5g` telah ter-leak dan di-block oleh Google.

---

## ✅ Solution: Get New API Key

### Step 1: Get New Gemini API Key

1. **Visit Google AI Studio:**

   ```
   https://aistudio.google.com/app/apikey
   ```

2. **Login with Google Account**

3. **Click "Create API Key"**

4. **Select Project** (atau create new project)

5. **Copy the new API Key**
   - Format: `AIzaSy...` (40+ characters)
   - Save it securely

---

### Step 2: Update Backend Configuration

1. **Open `.env` file:**

   ```bash
   cd /home/sky/project_2025/iNsight/insight-backend
   nano .env
   # atau
   code .env
   ```

2. **Replace old API key:**

   ```env
   # OLD (LEAKED):
   # GOOGLE_API_KEY=AIzaSyCbeA5ZwqLQ0cPPJ7xSGO6_RJh8l483n5g

   # NEW (paste your new key):
   GOOGLE_API_KEY=YOUR_NEW_API_KEY_HERE
   ```

3. **Save file** (Ctrl+X, Y, Enter in nano)

---

### Step 3: Restart Backend

```bash
# Stop current backend (Ctrl+C in the terminal running it)

# Or kill the process
pkill -f "node.*server.js"

# Restart backend
cd /home/sky/project_2025/iNsight/insight-backend
npm start
```

---

### Step 4: Test AI Improvement

1. **Open Email CMS** in browser

2. **Select or create a template**

3. **Click "Improve with AI"**

4. **✅ Should work now!**

---

## 🧪 Quick Test

```bash
# Test endpoint manually
curl -X POST http://localhost:4000/api/ai/improve-email \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "Test Email",
    "content": "Hello, this is a test email.",
    "segment": "Premium Loyalist"
  }'
```

**Expected Response:**

```json
{
  "status": "success",
  "data": {
    "improvedSubject": "...",
    "improvedContent": "...",
    "suggestions": ["..."]
  }
}
```

---

## 🔐 Security Tips

### DO:

✅ Keep API key in `.env` file (never commit)
✅ Add `.env` to `.gitignore`
✅ Use environment variables
✅ Regenerate key if leaked

### DON'T:

❌ Commit API key to Git
❌ Share API key publicly
❌ Hardcode in source code
❌ Post in screenshots

---

## 📝 What Was Fixed

### Backend (`insight-backend/src/routes/ai.js`)

```javascript
// Added better error handling for API key issues
catch (aiError) {
  if (aiError.message.includes("API key") ||
      aiError.message.includes("403") ||
      aiError.message.includes("leaked")) {
    return res.status(503).json({
      status: "error",
      message: "AI service is currently unavailable",
      code: "API_KEY_INVALID",
      instructions: "Please get a new API key..."
    });
  }
}
```

### Frontend (`insight-frontend/src/components/email/EmailCMSPage.jsx`)

```javascript
// Added user-friendly error messages
catch (error) {
  if (error.response?.data?.code === 'API_KEY_INVALID') {
    showNotification('⚠️ AI service unavailable: API key needs update', 'error')
  }
}
```

---

## 🎯 Alternative: Use Different AI Model

If you want to use a different model (optional):

### Edit: `insight-backend/src/libs/gemini.js`

```javascript
export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-1.5-flash", // or "gemini-1.5-pro"
});
```

**Available models:**

- `gemini-2.0-flash` (current, fastest, recommended)
- `gemini-1.5-flash` (stable, good balance)
- `gemini-1.5-pro` (most capable, slower)

---

## 📊 API Quota Information

**Free Tier Limits:**

- 15 requests per minute
- 1,500 requests per day
- 1 million tokens per minute

**For production:**

- Consider upgrading to paid tier
- Enable billing in Google Cloud Console
- Monitor usage in AI Studio dashboard

---

## 🚀 After Update Checklist

- [ ] Got new API key from AI Studio
- [ ] Updated `.env` file with new key
- [ ] Restarted backend server
- [ ] Tested AI improvement in UI
- [ ] Verified no errors in console
- [ ] API key working correctly

---

## 💡 Quick Commands

```bash
# 1. Open .env file
code /home/sky/project_2025/iNsight/insight-backend/.env

# 2. Kill existing backend
pkill -f "node.*server.js"

# 3. Restart backend
cd /home/sky/project_2025/iNsight/insight-backend && npm start

# 4. Test endpoint
curl -X POST http://localhost:4000/api/ai/improve-email \
  -H "Content-Type: application/json" \
  -d '{"subject":"Test","content":"Test email","segment":"Premium Loyalist"}'
```

---

## 📞 Support Links

- **Get API Key**: https://aistudio.google.com/app/apikey
- **Gemini Documentation**: https://ai.google.dev/docs
- **Google Cloud Console**: https://console.cloud.google.com
- **API Pricing**: https://ai.google.dev/pricing

---

## ✅ Summary

**Problem:** API key leaked and blocked by Google (403 error)

**Solution:**

1. Get new API key from AI Studio
2. Update `.env` file
3. Restart backend
4. Test AI improvement

**Time Required:** 2-3 minutes

**Status After Fix:** ✅ AI Improvement Working!

---

_Last Updated: December 9, 2025_
_Error Code: 403 Forbidden - API Key Leaked_
_Status: Waiting for new API key_
