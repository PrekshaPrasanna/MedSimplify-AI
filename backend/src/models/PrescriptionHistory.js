import mongoose from "mongoose";

const prescriptionHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rawText: {
      type: String,
      default: "",
    },
    medicines: [
      {
        name: String,
        dosage: String,
        duration: String,
        timings: String,
        timesPerDay: Number,
        instructions: String,
        plainLanguage: String,
        details: {
          use: String,
          sideEffects: String
        }
      }
    ],
  },
  { timestamps: true }
);

export const PrescriptionHistory = mongoose.model("PrescriptionHistory", prescriptionHistorySchema);
