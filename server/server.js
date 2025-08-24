import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import fs from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(join(__dirname, "uploads")));

// Routes
import dataRoutes from "./routes/dataRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
app.use("/api/data", dataRoutes);
app.use("/api/chat", chatRoutes);

// Root
app.get("/", (req, res) => {
  res.send(`<h1>Chota Sa RAG App</h1><p>Use /api/data or /api/chat</p>`);
});

// Ensure uploads dir
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`🔗 Qdrant URL: ${process.env.QDRANT_URL}`);
});
