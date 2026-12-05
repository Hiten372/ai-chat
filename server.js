import express from "express";
import connectDB from "./config/db.js";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import authMiddleware from "./middleware/auth.js";
import Chat from "./models/Chat.js";

import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";
import userRoutes from "./routes/user.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure MongoDB is connected before handling API requests
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(503).json({
      error: "Database connection failed. Please try again later.",
    });
  }
});

app.use(cors());
app.use(express.json());

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/user", userRoutes);

// Chat AI endpoint (requires auth)
app.post("/api/chat", authMiddleware, async (req, res) => {
  try {
    const { message, chatId } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    // If chatId provided, save user message to that chat
    let chat;
    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, userId: req.userId });
      if (chat) {
        chat.messages.push({
          role: "user",
          content: message,
          timestamp: new Date(),
        });

        // Auto-title from first user message
        if (
          chat.title === "New Chat" &&
          chat.messages.filter((m) => m.role === "user").length === 1
        ) {
          chat.title =
            message.substring(0, 50) + (message.length > 50 ? "..." : "");
        }
      }
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-120b",
          messages: [
            {
              role: "user",
              content: message,
            },
          ],
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      // Use 502 instead of forwarding the upstream status (e.g. 401)
      // so the client doesn't confuse an API key error with an auth error
      return res.status(502).json({
        error: data?.error?.message || "AI API Error",
      });
    }

    // Save assistant response to chat
    const assistantContent = data?.choices?.[0]?.message?.content;
    if (chat && assistantContent) {
      chat.messages.push({
        role: "assistant",
        content: assistantContent,
        timestamp: new Date(),
      });
      await chat.save();
    }

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

// Page routes
app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "register.html"));
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Start server (for local dev, not Vercel)
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

export default app;
