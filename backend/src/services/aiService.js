import { lookupMedicine, simplifyTerm } from "./datasetService.js";
import { evaluateValue } from "./clinicalRanges.js";

const dosagePattern =
  /(\d+(\.\d+)?\s?(mg|ml|mcg|tablet|capsule|drop|puff)s?)/gi;
const timingPattern =
  /(before food|after food|morning|night|twice daily|once daily|thrice daily|every \d+ (hours|hour))/gi;

function sentences(text) {
  return text
    .split(/[.!\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function simplifyText(rawText, eli10 = false) {
  const words = rawText.split(/\s+/).map((word) => {
    const cleaned = word.replace(/[^\w]/g, "");
    const simplified = simplifyTerm(cleaned);
    return simplified === cleaned
      ? word
      : word.replace(cleaned, simplified.toLowerCase());
  });

  const base = words.join(" ");
  if (!eli10) return base;
  return `Imagine your body is like a team. ${base} This report says what needs help and what is doing fine.`;
}

export function parsePrescription(rawText) {
  const lines = rawText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const medicines = lines
    .filter((line) => /tab|cap|syrup|inj|mg|ml/i.test(line))
    .map((line) => {
      const name = line.split(/\s+/).slice(0, 2).join(" ");
      const dosage = (line.match(dosagePattern) || []).join(", ") || "As prescribed";
      const timings = (line.match(timingPattern) || []).join(", ") || "Follow doctor guidance";
      const info = lookupMedicine(name);
      return {
        name,
        dosage,
        timings,
        plainLanguage: `Take ${name} ${dosage}. Timing: ${timings}.`,
        details: info,
      };
    });

  if (medicines.length) return medicines;

  const fallbackNames = rawText
    .match(/[A-Z][a-zA-Z]{2,}(?:\s\d+mg)?/g)
    ?.slice(0, 5)
    .map((name) => ({
      name,
      dosage: "As prescribed",
      timings: "Follow doctor guidance",
      plainLanguage: `Take ${name} as advised by your doctor.`,
      details: lookupMedicine(name),
    }));

  return fallbackNames?.length
    ? fallbackNames
    : [
        {
          name: "Unable to detect medicine names",
          dosage: "As prescribed",
          timings: "Follow doctor guidance",
          plainLanguage:
            "Prescription text was extracted but structured medicine parsing was limited.",
          details: null,
        },
      ];
}

export function summarizeReport(rawText) {
  const extractedValues = [];
  const valueRegex = /([A-Za-z\s]+)\s*[:=-]\s*(\d+(\.\d+)?)\s*([A-Za-z/%]+)?/g;
  let match;
  while ((match = valueRegex.exec(rawText))) {
    const testName = match[1].trim();
    const value = Number(match[2]);
    const assessment = evaluateValue(testName, value);
    extractedValues.push({
      testName,
      value,
      unit: match[4] || "",
      flag: assessment.flag,
      referenceRange: assessment.range,
    });
  }

  const abnormal = extractedValues.filter((v) => v.flag === "high" || v.flag === "low");
  const plain = simplifyText(rawText);
  const summary = sentences(rawText).slice(0, 3).join(". ");

  return {
    extractedValues,
    simplifiedExplanation: plain,
    shortSummary: summary || "No summary could be generated from this report.",
    warnings: abnormal.map(
      (v) =>
        `${v.testName} is ${v.flag}. Expected ${
          v.referenceRange?.min
        }-${v.referenceRange?.max} ${v.referenceRange?.unit || ""}.`
    ),
    disclaimer:
      "Educational support only. Use this as a helper and follow your doctor for diagnosis and treatment.",
  };
}
