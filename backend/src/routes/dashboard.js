import express from "express";
import { ReportHistory } from "../models/ReportHistory.js";
import { Reminder } from "../models/Reminder.js";
import { requireAuth } from "../middleware/auth.js";
import { getLanguage } from "../utils/lang.js";
import { translateJSONWithLLM } from "../services/llmService.js";

const router = express.Router();

router.get("/metrics", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const reports = await ReportHistory.find({ userId }).sort({ createdAt: -1 }).limit(10);
    const reminders = await Reminder.find({ userId, active: true });
    
    // Import PrescriptionHistory
    const { PrescriptionHistory } = await import("../models/PrescriptionHistory.js");
    const prescriptions = await PrescriptionHistory.find({ userId });
    
    // Extract some trends/metrics if possible
    let totalWarnings = 0;
    reports.forEach(r => {
      if (r.result?.warnings) totalWarnings += r.result.warnings.length;
    });

    let recentReports = reports;
    let activeReminders = reminders;
    
    const targetLanguage = getLanguage(req);
    if (targetLanguage !== "English") {
      if (recentReports.length > 0) {
        recentReports = await translateJSONWithLLM({ recentReports }, targetLanguage).then(res => res.recentReports || recentReports);
      }
      if (activeReminders.length > 0) {
        activeReminders = await translateJSONWithLLM({ activeReminders }, targetLanguage).then(res => res.activeReminders || activeReminders);
      }
    }

    res.json({ 
      metrics: {
        totalReports: reports.length,
        totalPrescriptions: prescriptions.length,
        activeReminders: reminders.length,
        totalWarnings,
        latestReportDate: reports.length > 0 ? reports[0].createdAt : null
      },
      recentReports,
      activeReminders
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch dashboard data." });
  }
});

export { router as dashboardRouter };
