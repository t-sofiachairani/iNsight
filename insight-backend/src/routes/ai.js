// src/routes/ai.js
import express from "express";
import { geminiModel } from "../libs/gemini.js";
import { getSegmentAISummary } from "../services/segmentationService.js";

const router = express.Router();

/**
 * Helper: Retry API call with exponential backoff
 */
async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      // Don't retry on 403 (API key error)
      if (err.status === 403) {
        throw err;
      }
      
      // Retry on 503 (service overload) or timeout
      if (err.status === 503 || err.message?.includes('timeout')) {
        if (i === maxRetries - 1) throw err; // Last retry, throw error
        
        const delay = Math.pow(2, i) * 1000; // 1s, 2s, 4s
        console.log(`⏳ Retry ${i + 1}/${maxRetries} after ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // Other errors, throw immediately
      throw err;
    }
  }
}

/**
 * POST /api/ai/improve-email
 * Improve email content with AI
 */
router.post("/improve-email", async (req, res) => {
  try {
    const { subject, content, body, segment, context } = req.body;
    
    // Support both 'content' and 'body' field names
    const emailContent = content || body;

    if (!emailContent) {
      return res.status(400).json({
        status: "error",
        message: "Email content is required",
      });
    }

    console.log("🤖 AI Improve Email Request:");
    console.log("Subject:", subject);
    console.log("Segment:", segment);
    console.log("Content length:", emailContent.length);

    const prompt = `You are an expert email marketing copywriter specializing in customer engagement for an iPhone retail business.

Current Email:
Subject: ${subject || "No subject"}
Target Segment: ${segment || "General"}
Content:
${emailContent}

${context ? `Additional Context: ${context}` : ""}

Please improve this email to be more engaging, persuasive, and effective. Focus on:
1. Clear and compelling subject line that increases open rates
2. Personalized and warm tone matching the target segment
3. Strong call-to-action that drives conversions
4. Concise yet impactful messaging
5. Professional formatting with proper spacing

IMPORTANT: Return ONLY a valid JSON object (no markdown, no code blocks, no extra text):
{
  "improvedSubject": "improved subject line here",
  "improvedContent": "improved email content here with proper line breaks",
  "suggestions": ["key improvement 1", "key improvement 2", "key improvement 3"]
}`;

    console.log("📤 Sending request to Gemini AI...");
    
    try {
      const result = await retryWithBackoff(() => geminiModel.generateContent(prompt));
      const response = result.response;
      const text = response.text().trim();
      
      console.log("📥 Raw AI response:", text.substring(0, 200) + "...");
      
      // Clean up response - remove markdown code blocks if present
      let cleanText = text
        .replace(/```json\s*/gi, '')
        .replace(/```\s*/g, '')
        .trim();
      
      // Parse JSON response
      const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error("❌ No valid JSON found in response");
        throw new Error("Invalid AI response format");
      }
      
      const improved = JSON.parse(jsonMatch[0]);
      
      console.log("✅ AI improvement successful");

      res.json({
        status: "success",
        data: improved,
      });
    } catch (aiError) {
      // Check if it's an API key issue
      if (aiError.message && (aiError.message.includes("API key") || aiError.message.includes("403") || aiError.message.includes("leaked"))) {
        console.error("❌ API Key Error:", aiError.message);
        
        // Return a helpful error with instructions
        return res.status(503).json({
          status: "error",
          message: "AI service is currently unavailable. The API key needs to be updated.",
          code: "API_KEY_INVALID",
          instructions: "Please get a new Google Gemini API key from https://aistudio.google.com/app/apikey and update it in the backend .env file",
          error: "Google API key was reported as leaked or invalid"
        });
      }
      
      // Re-throw other errors
      throw aiError;
    }
  } catch (error) {
    console.error("❌ AI improve email error:", error);
    res.status(500).json({
      status: "error",
      message: "Failed to improve email content",
      error: error.message,
    });
  }
});

/**
 * ============================
 * 🔥 PERSONA PROMPT GENERATOR
 * ============================
 */
function buildPersonaPrompt(summary) {
  return `
Anda adalah AI Marketing Strategist.
Tugas Anda adalah membuat persona pelanggan untuk penjualan retail iPhone berdasarkan data perilaku berikut:

=== SEGMENT SUMMARY ===
${JSON.stringify(summary, null, 2)}
=======================

Buatkan persona pelanggan (user) dalam bentuk JSON dengan struktur berikut:

{
  "personaName": "string — nama warga indonesia terdiri dari 2 atau 3 kata",
  "tagline": "string — deskripsi 5–10 kata seperti slide marketing",
  "description": "2–3 kalimat storytelling, jelaskan gaya hidup & perilaku belanja",
  "behaviorTraits": [
    "pola belanja dan perilaku berdasarkan data yang diberikan",
    "preferensi produk (brand, storage, warna)",
    "kebiasaan waktu belanja (weekday vs weekend)",
    "kebiasaan jumlah item per order"
  ],
  "motivations": [
    "hal-hal yang mendorong mereka membeli"
  ],
  "painPoints": [
    "masalah atau kekhawatiran pelanggan yang relevan"
  ],
  "dataSignals": {
    "dominantCities": [...],
    "topBrands": [...],
    "topColors": [...],
    "topStorage": [...],
    "topPaymentMethods": [...],
    "avgPurchaseIntervalDays": number,
    "weekdayVsWeekendShare": {
      "weekday": number,
      "weekend": number
    }
  }
}

RULES:
- Jawab DALAM JSON VALID.
- Jangan gunakan markdown.
- Jangan tambahkan komentar atau teks di luar JSON.
- Gunakan insight yang berasal dari data, bukan generatif random.
- Persona harus mencerminkan perilaku nyata berdasarkan summary.
- Jawab dalam bahasa Indonesia.
- Gunakan hanya angka yang tersedia di summary (contoh: avgRecency, avgFrequency, avgMonetary, customerCount, avgAge).
- Jangan mengarang angka baru yang tidak ada di summary (misalnya "5-6 item per pesanan") kalau angkanya tidak ada di data.
- Boleh menyimpulkan pola secara kualitatif ("membeli beberapa item sekaligus") tapi tanpa angka spesifik.
  `;
}

/**
 * ===============================
 * 🔥 STRATEGY PROMPT GENERATOR
 * ===============================
 */
function buildStrategyPrompt(summary) {
  return `
Anda adalah AI Business Strategist.
Gunakan data berikut untuk membuat strategi pemasaran dan retensi pelanggan untuk produk penjualan retail brand iPhone:

=== SEGMENT SUMMARY ===
${JSON.stringify(summary, null, 2)}
=======================

Buat JSON VALID berikut:

{
  "title": "judul strategi",
  "positioning": "1 paragraf — bagaimana brand memposisikan diri untuk segmen ini",
  "keyMessages": [
    "pesan utama marketing yang relevan"
  ],
  "shortTermPlays": [
    "aksi taktis 0-30 hari (diskon, bundle, trigger berdasarkan data)"
  ],
  "longTermPlays": [
    "aksi strategis jangka panjang (loyalty, membership, upgrade)"
  ],
  "dataDrivenTriggers": [
    "pemicu otomatis berbasis data, misalnya interval pembelian",
    "pembelian weekend vs weekday",
    "preferensi brand/storage/warn"
  ]
}

RULES:
- Jawab dalam JSON VALID.
- Jangan gunakan markdown.
- Jangan menambahkan teks lain.
- Strategi harus 100% berbasis data pada summary.
  `;
}

/**
 * ===============================
 * 🔥 POST /api/ai/segment/persona
 * ===============================
 */
router.post("/segment/persona", async (req, res) => {
  try {
    const { segmentId } = req.body;

    if (!segmentId) {
      return res.status(400).json({
        status: "error",
        message: "segmentId is required",
      });
    }

    // Ambil data lengkap segment AI summary
    const summary = await getSegmentAISummary(segmentId);

    if (!summary) {
      return res.status(404).json({
        status: "error",
        message: "Segment not found",
      });
    }

    const prompt = buildPersonaPrompt(summary);
    
    // Add timeout wrapper with retry
    const result = await retryWithBackoff(() => 
      Promise.race([
        geminiModel.generateContent(prompt),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('AI request timeout after 30s')), 30000)
        )
      ])
    );
    let text = result.response.text().trim();

    // Bersihkan markdown
    text = text.replace(/```json/gi, "").replace(/```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      console.error("Failed to parse persona JSON:", text);
      return res.status(500).json({
        status: "error",
        message: "Failed to parse AI persona response",
        raw: text,
      });
    }

    return res.json({
      status: "success",
      data: parsed,
    });
  } catch (err) {
    console.error("AI Persona Error:", err);
    
    // Check if it's an API key error
    if (err.status === 403 || err.message?.includes('API key')) {
      return res.status(503).json({
        status: "error",
        message: "AI service unavailable. Please check API key configuration.",
        code: "API_KEY_ERROR"
      });
    }
    
    // Check if it's a timeout
    if (err.message?.includes('timeout')) {
      return res.status(504).json({
        status: "error",
        message: "AI request timeout. Please try again.",
        code: "TIMEOUT"
      });
    }
    
    return res.status(500).json({
      status: "error",
      message: err.message || "AI persona generation failed",
    });
  }
});

/**
 * ================================
 * 🔥 POST /api/ai/segment/strategy
 * ================================
 */
router.post("/segment/strategy", async (req, res) => {
  try {
    const { segmentId } = req.body;

    if (!segmentId) {
      return res.status(400).json({
        status: "error",
        message: "segmentId is required",
      });
    }

    const summary = await getSegmentAISummary(segmentId);

    if (!summary) {
      return res.status(404).json({
        status: "error",
        message: "Segment not found",
      });
    }

    const prompt = buildStrategyPrompt(summary);
    const result = await retryWithBackoff(() => geminiModel.generateContent(prompt));
    let text = result.response.text().trim();

    text = text.replace(/```json/gi, "").replace(/```/g, "").trim();

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      console.error("Failed to parse strategy JSON:", text);
      return res.status(500).json({
        status: "error",
        message: "Failed to parse AI strategy response",
        raw: text,
      });
    }

    return res.json({
      status: "success",
      data: parsed,
    });
  } catch (err) {
    console.error("AI Strategy Error:", err);
    return res.status(500).json({
      status: "error",
      message: err.message || "AI strategy generation failed",
    });
  }
});

export default router;