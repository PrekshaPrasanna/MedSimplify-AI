import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { parsePrescription, simplifyText } from "../services/aiService.js";
import { extractTextFromFile } from "../services/fileParser.js";
import { getLanguage } from "../utils/lang.js";
import { translateJSONWithLLM } from "../services/llmService.js";

export const analyzerRouter = Router();
analyzerRouter.use(requireAuth);

async function analyzePrescriptionHandler(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please upload a prescription image or PDF." });
    }
    let rawText = "";
    if (req.file.mimetype && req.file.mimetype.startsWith("image/")) {
      rawText = "Image uploaded (Handled by Vision AI)";
    } else {
      rawText = await extractTextFromFile(req.file);
    }
    
    // Parse using LLM Vision for high accuracy
    const { extractPrescriptionWithLLM } = await import("../services/llmService.js");
    const targetLanguage = getLanguage(req);
    let medicines = await extractPrescriptionWithLLM(req.file, targetLanguage);
    
    if (!medicines || medicines.length === 0) {
      // Fallback if LLM fails
      medicines = [{
        name: "Unable to detect medicine names via AI",
        dosage: "As prescribed",
        timings: "Follow doctor guidance",
        plainLanguage: "Prescription text was extracted but structured medicine parsing failed.",
        details: null,
      }];
    }

    // Save to database
    const { PrescriptionHistory } = await import("../models/PrescriptionHistory.js");
    const saved = new PrescriptionHistory({
      userId: req.user.id || req.user._id,
      rawText,
      medicines,
    });
    await saved.save();

    res.json({
      rawText,
      medicines,
      simplifiedText: simplifyText(rawText),
      historyId: saved._id
    });
  } catch (error) {
    next(error);
  }
}

analyzerRouter.post("/", upload.single("file"), analyzePrescriptionHandler);
analyzerRouter.post("/analyze", upload.single("file"), analyzePrescriptionHandler);

analyzerRouter.get("/history", async (req, res, next) => {
  try {
    const { PrescriptionHistory } = await import("../models/PrescriptionHistory.js");
    let history = await PrescriptionHistory.find({ userId: req.user.id || req.user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    
    const targetLanguage = getLanguage(req);
    if (targetLanguage !== "English" && history.length > 0) {
      history = await translateJSONWithLLM({ history }, targetLanguage).then(res => res.history || history);
    }
    
    res.json({ history });
  } catch (error) {
    next(error);
  }
});

analyzerRouter.delete("/history/:id", async (req, res, next) => {
  try {
    const { PrescriptionHistory } = await import("../models/PrescriptionHistory.js");
    await PrescriptionHistory.findOneAndDelete({ _id: req.params.id, userId: req.user.id || req.user._id });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});
