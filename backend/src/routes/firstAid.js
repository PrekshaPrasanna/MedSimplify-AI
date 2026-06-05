import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import {
  getFirstAidGuidance,
  getKnowledgeBaseTopics,
} from "../services/firstAidService.js";
import { getLanguage } from "../utils/lang.js";

export const firstAidRouter = Router();
firstAidRouter.use(requireAuth);

async function firstAidHandler(req, res, next) {
  try {
    const query = req.body.query || req.query.q || "";
    if (!query.trim()) {
      return res.status(400).json({ message: "Please enter a first aid query." });
    }
    const targetLanguage = getLanguage(req);
    const result = await getFirstAidGuidance(query, targetLanguage);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

firstAidRouter.get("/topics", (_req, res) => {
  res.json({ topics: getKnowledgeBaseTopics() });
});
firstAidRouter.post("/", firstAidHandler);
firstAidRouter.post("/guides", firstAidHandler);
