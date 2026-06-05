import mongoose from "mongoose";

const extractedValueSchema = new mongoose.Schema(
  {
    testName: String,
    value: Number,
    unit: String,
    flag: String,
    referenceRange: {
      min: Number,
      max: Number,
      unit: String,
    },
  },
  { _id: false }
);

const reportHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    shortSummary: { type: String, default: "" },
    simplifiedExplanation: { type: String, default: "" },
    warnings: { type: [String], default: [] },
    extractedValues: { type: [extractedValueSchema], default: [] },
  },
  { timestamps: true }
);

export const ReportHistory = mongoose.model("ReportHistory", reportHistorySchema);
