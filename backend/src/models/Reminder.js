import mongoose from "mongoose";

const ReminderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    medicineName: { type: String, required: true },
    dosage: { type: String, required: true },
    time: { type: String, required: true }, // e.g. "08:00"
    frequency: { type: String, default: "Daily" }, // Daily, Weekly
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Reminder = mongoose.model("Reminder", ReminderSchema);
