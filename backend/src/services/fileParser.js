import pdfParse from "pdf-parse";
import Tesseract from "tesseract.js";

export async function extractTextFromFile(file) {
  if (!file) throw new Error("File is required.");

  if (file.mimetype === "application/pdf") {
    const parsed = await pdfParse(file.buffer);
    return parsed.text || "";
  }

  if (file.mimetype.startsWith("image/")) {
    const result = await Tesseract.recognize(file.buffer, "eng");
    return result?.data?.text || "";
  }

  if (file.mimetype === "text/plain") {
    return file.buffer.toString("utf-8");
  }

  throw new Error("Cannot parse this file type.");
}
