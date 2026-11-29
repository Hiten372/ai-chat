import express from "express";
import authMiddleware from "../middleware/auth.js";
import Chat from "../models/Chat.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Get all chats for user (titles + ids only)
router.get("/", async (req, res) => {
  try {
    const chats = await Chat.find({ userId: req.userId })
      .select("title createdAt updatedAt")
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (error) {
    console.error("Get chats error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get a single chat with messages
router.get("/:id", async (req, res) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    res.json(chat);
  } catch (error) {
    console.error("Get chat error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Create a new chat
router.post("/", async (req, res) => {
  try {
    const chat = new Chat({
      userId: req.userId,
      title: req.body.title || "New Chat",
      messages: [],
    });

    await chat.save();
    res.status(201).json(chat);
  } catch (error) {
    console.error("Create chat error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Add a message to a chat
router.post("/:id/messages", async (req, res) => {
  try {
    const { role, content } = req.body;

    if (!role || !content) {
      return res.status(400).json({ error: "Role and content are required" });
    }

    const chat = await Chat.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    chat.messages.push({ role, content, timestamp: new Date() });

    // Auto-title from first user message
    if (
      chat.title === "New Chat" &&
      role === "user" &&
      chat.messages.filter((m) => m.role === "user").length === 1
    ) {
      chat.title = content.substring(0, 50) + (content.length > 50 ? "..." : "");
    }

    await chat.save();
    res.json(chat);
  } catch (error) {
    console.error("Add message error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

// Delete a chat
router.delete("/:id", async (req, res) => {
  try {
    const chat = await Chat.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    res.json({ message: "Chat deleted" });
  } catch (error) {
    console.error("Delete chat error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
