import express from "express";
import { generateChatResponse } from "../services/chatService.js";
import { requireAuth } from "../middleware/auth.js";
import { getLanguage } from "../utils/lang.js";

const router = express.Router();

router.post("/", requireAuth, async (req, res) => {
  try {
    const { message, history, context } = req.body;
    if (!message) {
      return res.status(400).json({ message: "Message is required" });
    }
    
    const targetLanguage = getLanguage(req);
    const reply = await generateChatResponse(message, history, context, targetLanguage);
    res.json({ reply });
  } catch (error) {
    res.status(500).json({ message: "Chat error: " + error.message });
  }
});

export { router as chatRouter };
