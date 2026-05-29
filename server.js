const path = require("path");
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
require("dotenv").config();

const app = express();
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "wanzi",
  connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT || 2500),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

app.use(cors());
app.use(express.json({ limit: "32kb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "wanziyu-blog", time: new Date().toISOString() });
});

app.get("/api/comments", async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, username, content, created_at FROM comments ORDER BY created_at DESC, id DESC LIMIT 100"
    );
    res.json({ comments: rows });
  } catch (error) {
    next(error);
  }
});

app.post("/api/comments", async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim();
    const content = String(req.body.content || "").trim();

    if (username.length < 2 || username.length > 64) {
      return res.status(400).json({ message: "username must be 2-64 characters." });
    }

    if (content.length < 1 || content.length > 1000) {
      return res.status(400).json({ message: "content must be 1-1000 characters." });
    }

    const [result] = await pool.execute(
      "INSERT INTO comments (username, content) VALUES (?, ?)",
      [username, content]
    );

    const [rows] = await pool.execute(
      "SELECT id, username, content, created_at FROM comments WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json({ comment: rows[0] });
  } catch (error) {
    next(error);
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({
    message: "Comment service is unavailable. Check MySQL connection and schema.sql."
  });
});

app.listen(port, host, () => {
  console.log(`WanZiyu blog is running at http://${host}:${port}`);
});
