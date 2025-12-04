// src/libs/gemini.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GOOGLE_API_KEY;
if (!apiKey) {
  console.warn("GOOGLE_API_KEY not set in .env");
}

const genAI = new GoogleGenerativeAI(apiKey);

// pakai model yang kemarin sudah pasti jalan di Colab
export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
});