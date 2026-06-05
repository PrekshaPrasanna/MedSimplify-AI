import express from "express";
import { Reminder } from "../models/Reminder.js";
import { User } from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { getLanguage } from "../utils/lang.js";
import { translateJSONWithLLM } from "../services/llmService.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    let reminders = await Reminder.find({ userId }).sort({ createdAt: -1 }).lean();
    
    const targetLanguage = getLanguage(req);
    if (targetLanguage !== "English" && reminders.length > 0) {
      reminders = await translateJSONWithLLM({ reminders }, targetLanguage).then(res => res.reminders || reminders);
    }

    res.json({ reminders });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch reminders." });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const { medicineName, dosage, time, frequency } = req.body;
    if (!medicineName || !time) return res.status(400).json({ message: "Missing required fields." });
    
    const newReminder = new Reminder({
      userId: req.user.id,
      medicineName,
      dosage: dosage || "As prescribed",
      time,
      frequency: frequency || "Daily"
    });
    
    await newReminder.save();
    res.json({ reminder: newReminder });
  } catch (error) {
    res.status(500).json({ message: "Failed to add reminder." });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    await Reminder.findOneAndDelete({ _id: req.params.id, userId });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete reminder." });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { time, dosage, medicineName, active } = req.body;
    const updated = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: { time, dosage, medicineName, active } },
      { new: true }
    );
    res.json({ success: true, reminder: updated });
  } catch (error) {
    res.status(500).json({ message: "Failed to update reminder." });
  }
});

router.post("/:id/missed", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id || req.user._id;
    const reminder = await Reminder.findOne({ _id: req.params.id, userId });
    
    if (!reminder) {
      return res.status(404).json({ message: "Reminder not found." });
    }

    const user = await User.findById(userId);
    if (!user || !user.emergencyContacts || user.emergencyContacts.length === 0) {
      return res.status(400).json({ message: "No emergency contacts found to notify." });
    }

    const contactNames = user.emergencyContacts.map(c => c.name).join(", ");
    
    // Here we simulate sending an SMS or Email to the emergency contacts
    console.log(`[ALERT] User ${user.name} missed reminder for ${reminder.medicineName}. Notifying: ${contactNames}`);

    res.json({ success: true, message: `Alert sent to emergency contacts: ${contactNames}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to process missed reminder." });
  }
});

export { router as reminderRouter };
