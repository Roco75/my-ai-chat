import express from "express";
import WebSocket, { WebSocketServer } from "ws";
import { GoogleGenerativeAI } from "@google/generative-ai";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config(); // Load .env file

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files from "public"
app.use(express.static(path.join(__dirname, "public")));

const server = app.listen(3000, () => {
  console.log("✅ Server running at http://localhost:3000");
});

// WebSocket server
const wss = new WebSocketServer({ server });

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

wss.on("connection", (ws) => {
  console.log("💬 Client connected");

  ws.on("message", async (message) => {
    try {
      const userMessage = message.toString();
      console.log("User:", userMessage);

      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash", // streaming-friendly model
      });

      const stream = await model.generateContentStream({
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
      });

      for await (const chunk of stream.stream) {
        const chunkText = chunk.text();
        if (chunkText) {
          ws.send(chunkText);
        }
      }

      ws.send("[END]");
    } catch (err) {
      console.error("❌ Error:", err);
      ws.send("[ERROR]");
    }
  });

  ws.on("close", () => {
    console.log("🔌 Client disconnected");
  });
});
