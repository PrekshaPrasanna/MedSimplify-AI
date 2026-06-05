import ExcelJS from "exceljs";
import fs from "fs";
import path from "path";

const dataDir = path.resolve(process.cwd(), "..", "data");

const dataset = {
  medicalTerms: new Map(),
  medicineInfo: new Map(),
};

async function parseWorkbook(filePath, parser) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);
  workbook.eachSheet((sheet) => {
    const rows = [];
    sheet.eachRow((row) => rows.push(row.values));
    parser(rows);
  });
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

export async function loadDatasets() {
  if (!fs.existsSync(dataDir)) return;

  const files = fs.readdirSync(dataDir).filter((f) => f.endsWith(".xlsx"));
  for (const file of files) {
    const filePath = path.join(dataDir, file);
    if (file.toLowerCase().includes("term")) {
      await parseWorkbook(filePath, (rows) => {
        rows.slice(1).forEach((r) => {
          const key = normalize(r[1]);
          const simple = String(r[2] || "").trim();
          if (key && simple) dataset.medicalTerms.set(key, simple);
        });
      });
    }
    if (file.toLowerCase().includes("medicine")) {
      await parseWorkbook(filePath, (rows) => {
        rows.slice(1).forEach((r) => {
          const key = normalize(r[1]);
          if (!key) return;
          dataset.medicineInfo.set(key, {
            name: String(r[1] || "").trim(),
            use: String(r[2] || "").trim(),
            sideEffects: String(r[3] || "").trim(),
          });
        });
      });
    }
  }
}

export function simplifyTerm(word) {
  const key = normalize(word);
  return dataset.medicalTerms.get(key) || word;
}

export function lookupMedicine(name) {
  return dataset.medicineInfo.get(normalize(name)) || null;
}
