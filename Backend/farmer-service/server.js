require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// DB connection
const { Pool } = require("pg");
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
});

// Routers
app.use("/api/vegetables", require("./routes/vegetableRoutes"));
app.use("/api/auth", require("./routes/authRoutes"));

// ── AI Chat ──────────────────────────────────────  ← මෙතන add කරන්න
const aiChat = require("./routes/aiChat");
app.use("/api", aiChat);
// ─────────────────────────────────────────────────

// Health check
app.get("/health", (_, res) => res.json({ status: "ok" }));

const PORT = process.env.FARMER_PORT || 5002;
app.listen(PORT, () => console.log(`🚀 Farmer Service on port ${PORT}`));