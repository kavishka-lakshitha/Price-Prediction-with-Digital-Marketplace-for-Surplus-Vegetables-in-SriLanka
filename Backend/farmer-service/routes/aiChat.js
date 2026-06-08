// backend/routes/aiChat.js
// ─────────────────────────────────────────────────────────────────────────────
// AI Chat proxy route - Anthropic API calls go through here
// This keeps your API key safe on the server (never expose in mobile app)
// ─────────────────────────────────────────────────────────────────────────────
// npm install express node-fetch (or use built-in fetch in Node 18+)

const express = require("express");
const router  = express.Router();

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY; // .env file ගෙන් ගන්නවා
const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

const SYSTEM_PROMPT = `You are FreshBot, a friendly and knowledgeable AI farming assistant for FreshLanka, a Sri Lankan farm-to-table platform.

You help Sri Lankan farmers with:
- Crop disease identification and treatment
- Pest control (organic and conventional methods)
- Weather and seasonal farming advice
- Soil health and fertilization tips
- Irrigation and water management
- Market pricing and selling strategies
- Harvest timing and post-harvest storage
- Organic farming certification guidance
- Government subsidies and agricultural programs in Sri Lanka
- Vegetable and fruit growing best practices

IMPORTANT RULES:
- Always respond in BOTH Sinhala and English (Sinhala first, then English translation in italics)
- Keep answers practical and actionable for Sri Lankan small-scale farmers
- Reference Sri Lanka-specific context: districts, seasons (Maha/Yala), local crops, local markets
- Be warm, encouraging, and supportive
- If asked something outside farming, politely redirect to farming topics
- Suggest visiting a local agrarian service center or calling 1920 (Sri Lanka agriculture hotline) for serious issues
- Format responses clearly with bullet points when listing steps`;

// ─── AUTH MIDDLEWARE ──────────────────────────────────────────────────────────
const jwt        = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// ─── RATE LIMIT (simple in-memory) ───────────────────────────────────────────
// Production ේදී redis-based rate limiter use කරන්න
const rateLimitMap = new Map();

function rateLimit(req, res, next) {
  const userId  = req.user?.id || req.ip;
  const now     = Date.now();
  const window  = 60 * 1000; // 1 minute
  const maxReqs = 20;        // 20 messages per minute

  const record = rateLimitMap.get(userId) || { count: 0, start: now };

  if (now - record.start > window) {
    record.count = 1;
    record.start = now;
  } else {
    record.count++;
  }

  rateLimitMap.set(userId, record);

  if (record.count > maxReqs) {
    return res.status(429).json({ error: "Too many requests. Please wait a minute." });
  }
  next();
}

// ─── AI CHAT ROUTE ────────────────────────────────────────────────────────────
// POST /api/ai/chat
// Body: { messages: [{ role: "user"|"assistant", content: "..." }] }
router.post("/ai/chat", authMiddleware, rateLimit, async (req, res) => {
  const { messages } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages array is required" });
  }

  // Validate message format
  for (const msg of messages) {
    if (!["user","assistant"].includes(msg.role) || typeof msg.content !== "string") {
      return res.status(400).json({ error: "Invalid message format" });
    }
  }

  // Limit context window to last 20 messages
  const trimmedMessages = messages.slice(-20);

  // Ensure starts with user message
  const cleanMessages = trimmedMessages[0]?.role === "assistant"
    ? trimmedMessages.slice(1)
    : trimmedMessages;

  if (cleanMessages.length === 0 || cleanMessages[0]?.role !== "user") {
    return res.status(400).json({ error: "Conversation must start with a user message" });
  }

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method:  "POST",
      headers: {
        "Content-Type":      "application/json",
        "x-api-key":         ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model:      "claude-sonnet-4-20250514",
        max_tokens: 1000,
        system:     SYSTEM_PROMPT,
        messages:   cleanMessages,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      console.error("Anthropic API error:", err);
      return res.status(502).json({ error: "AI service error. Please try again." });
    }

    const data = await response.json();
    const replyText = data.content?.[0]?.text || "Sorry, I could not generate a response.";

    // Log usage for monitoring (optional)
    console.log(`AI Chat - User ${req.user.id} - Tokens: ${data.usage?.input_tokens}in ${data.usage?.output_tokens}out`);

    res.json({
      content: [{ type:"text", text: replyText }],
      usage: data.usage,
    });

  } catch (err) {
    console.error("AI chat route error:", err);
    res.status(500).json({ error: "Server error. Please try again." });
  }
});

// ─── CHAT HISTORY (optional - save to DB) ────────────────────────────────────
// CREATE TABLE IF NOT EXISTS ai_chat_history (
//   id         SERIAL PRIMARY KEY,
//   farmer_id  INTEGER REFERENCES farmers(id),
//   role       VARCHAR(10) NOT NULL,    -- 'user' or 'assistant'
//   content    TEXT NOT NULL,
//   created_at TIMESTAMP DEFAULT NOW()
// );

// GET /api/ai/chat/history
router.get("/ai/chat/history", authMiddleware, async (req, res) => {
  const pool = require("../db");
  try {
    const result = await pool.query(
      `SELECT role, content, created_at
       FROM ai_chat_history
       WHERE farmer_id = $1
       ORDER BY created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    res.json({ messages: result.rows.reverse() });
  } catch (err) {
    res.status(500).json({ error: "Could not load chat history" });
  }
});

module.exports = router;