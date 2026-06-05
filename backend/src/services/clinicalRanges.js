const ranges = {
  hemoglobin: { min: 12, max: 17.5, unit: "g/dL" },
  glucose: { min: 70, max: 140, unit: "mg/dL" },
  "fasting glucose": { min: 70, max: 99, unit: "mg/dL" },
  cholesterol: { min: 120, max: 200, unit: "mg/dL" },
  platelets: { min: 150, max: 450, unit: "10^3/uL" },
  creatinine: { min: 0.6, max: 1.3, unit: "mg/dL" },
  sodium: { min: 135, max: 145, unit: "mmol/L" },
  potassium: { min: 3.5, max: 5.1, unit: "mmol/L" },
  tsh: { min: 0.4, max: 4.0, unit: "mIU/L" },
  wbc: { min: 4, max: 11, unit: "10^3/uL" },
};

function normalize(name) {
  return String(name || "").trim().toLowerCase();
}

export function getReferenceRange(testName) {
  const key = normalize(testName);
  const direct = ranges[key];
  if (direct) return direct;
  const partialMatch = Object.entries(ranges).find(([k]) => key.includes(k));
  return partialMatch?.[1] || null;
}

export function evaluateValue(testName, value) {
  const range = getReferenceRange(testName);
  if (!range || Number.isNaN(value)) {
    return { flag: "unknown", range: null };
  }
  if (value < range.min) return { flag: "low", range };
  if (value > range.max) return { flag: "high", range };
  return { flag: "normal", range };
}
