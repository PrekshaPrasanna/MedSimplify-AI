import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { simplifyText, summarizeReport } from "../services/aiService.js";
import { extractTextFromFile } from "../services/fileParser.js";
import { generateLLMSummary, translateJSONWithLLM } from "../services/llmService.js";
import {
  getReportHistory,
  saveReportHistory,
} from "../services/reportHistoryService.js";
import { getLanguage } from "../utils/lang.js";

export const reportRouter = Router();
reportRouter.use(requireAuth);

async function analyzeReportHandler(req, res, next) {
  try {
    const eli10 = req.body.eli10 === "true";
    const rawText = req.body.text || (req.file ? await extractTextFromFile(req.file) : "");
    if (!rawText?.trim()) {
      return res
        .status(400)
        .json({ message: "Please provide report text or upload a supported file." });
    }
    const targetLanguage = getLanguage(req);
    const llmSummary = await generateLLMSummary(rawText, eli10, targetLanguage);
    
    if (!llmSummary) {
      return res.status(500).json({ message: "Failed to generate AI report summary." });
    }

    const finalSummary = llmSummary;

    const saved = await saveReportHistory(req.user.id, {
      shortSummary: finalSummary.shortSummary,
      simplifiedExplanation: finalSummary.simplifiedExplanation,
      warnings: finalSummary.warnings,
      extractedValues: finalSummary.extractedValues,
    });

    res.json({ rawText, ...finalSummary, historyId: saved.id });
  } catch (error) {
    next(error);
  }
}

reportRouter.post("/", upload.single("file"), analyzeReportHandler);
reportRouter.post("/simplify", upload.single("file"), analyzeReportHandler);

reportRouter.get("/history", async (req, res, next) => {
  try {
    let history = await getReportHistory(req.user.id);
    
    const targetLanguage = getLanguage(req);
    if (targetLanguage !== "English" && history.length > 0) {
      history = await translateJSONWithLLM({ history }, targetLanguage).then(res => res.history || history);
    }

    res.json({ reports: history });
  } catch (error) {
    next(error);
  }
});

reportRouter.delete("/history/:id", async (req, res, next) => {
  try {
    const { deleteReportHistory } = await import("../services/reportHistoryService.js");
    await deleteReportHistory(req.user.id, req.params.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});
