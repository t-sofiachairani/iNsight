// src/routes/ai.js
import express from "express";
import { geminiModel } from "../libs/gemini.js";

const router = express.Router();

// Helper: build prompt persona
function buildPersonaPrompt(segmentName, summary) {
  return `
You are an AI marketing strategist for an iPhone retail analytics app called "iNsight".

The target segment is: "${segmentName}".

Here is the numeric summary:
${JSON.stringify(summary, null, 2)}

Using the data above, generate a concise JSON object with this EXACT shape (valid JSON):

{
  "personaName": "string",
  "description": "2-3 kalimat storytelling dalam bahasa Indonesia",
  "behaviorTraits": ["..."],
  "goals": ["..."],
  "painPoints": ["..."]
}

Rules:
- Jawab dalam bahasa Indonesia.
- Jangan tambahkan markdown.
- Jangan tambahkan teks di luar JSON.
- Jangan gunakan komentar.
`;
}

// Helper: build prompt strategy
function buildStrategyPrompt(segmentName, summary) {
  return `
You are an AI business strategist for an iPhone retail analytics app called "iNsight".

The target segment is: "${segmentName}".

Here is the numeric summary:
${JSON.stringify(summary, null, 2)}

Generate a JSON object with the following shape (valid JSON):

{
  "title": "string",
  "positioning": "1 paragraf positioning dalam bahasa Indonesia",
  "keyMessages": ["..."],
  "shortTermPlays": ["..."],
  "longTermPlays": ["..."]
}

Rules:
- Fokus pada campaign marketing, retensi, dan upsell.
- Jawab dalam bahasa Indonesia.
- Jangan tambahkan markdown.
- Jangan tambahkan teks di luar JSON.
- Jangan gunakan komentar.
`;
}

// POST /api/ai/segment/persona
router.post("/segment/persona", async (req, res) => {
  try {
    const { segmentName, segmentSummary } = req.body;

    if (!segmentName) {
      return res.status(400).json({
        status: "error",
        message: "segmentName is required",
      });
    }

    const prompt = buildPersonaPrompt(segmentName, segmentSummary || {});

    const result = await geminiModel.generateContent(prompt);
    const text = result.response.text().trim();

    let parsed;
    try {
      const cleaned = text
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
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
    console.error("AI Persona error:", err);
    return res.status(500).json({
      status: "error",
      message: err.message || "AI persona generation failed",
    });
  }
});

// POST /api/ai/segment/strategy
router.post("/segment/strategy", async (req, res) => {
  try {
    const { segmentName, segmentSummary } = req.body;

    if (!segmentName) {
      return res.status(400).json({
        status: "error",
        message: "segmentName is required",
      });
    }

    const prompt = buildStrategyPrompt(segmentName, segmentSummary || {});

    const result = await geminiModel.generateContent(prompt);
    const text = result.response.text().trim();

    let parsed;
    try {
      const cleaned = text
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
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
    console.error("AI Strategy error:", err);
    return res.status(500).json({
      status: "error",
      message: err.message || "AI strategy generation failed",
    });
  }
});

export default router;