import { ReportHistory } from "../models/ReportHistory.js";

export async function saveReportHistory(userId, entry) {
  const report = await ReportHistory.create({
    userId,
    ...entry,
  });
  return {
    id: report._id.toString(),
    createdAt: report.createdAt,
    ...entry,
  };
}

export async function getReportHistory(userId) {
  const items = await ReportHistory.find({ userId })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  return items.map((item) => ({
    id: item._id.toString(),
    createdAt: item.createdAt,
    shortSummary: item.shortSummary,
    simplifiedExplanation: item.simplifiedExplanation,
    warnings: item.warnings || [],
    extractedValues: item.extractedValues || [],
  }));
}

export async function deleteReportHistory(userId, reportId) {
  await ReportHistory.findOneAndDelete({ _id: reportId, userId });
}
