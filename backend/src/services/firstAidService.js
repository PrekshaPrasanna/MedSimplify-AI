import Fuse from "fuse.js";
import fs from "fs";
import path from "path";
import { generateFirstAidAI } from "./llmService.js";

const knowledgePath = path.resolve(process.cwd(), "src", "data", "firstAidKnowledge.json");
const knowledgeBase = JSON.parse(fs.readFileSync(knowledgePath, "utf-8"));

const emergencyPhrases = [
  "not breathing",
  "unconscious",
  "severe bleeding",
  "heavy bleeding",
  "heart attack",
  "stroke",
  "no pulse",
  "choking",
  "cannot breathe",
  "can't breathe",
  "passed out",
  "fainted",
];

const fuse = new Fuse(knowledgeBase, {
  includeScore: true,
  threshold: 0.35,
  keys: ["title", "keywords"],
});

function normalize(text = "") {
  return text.toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
}

function emergencyWarning(query) {
  const normalized = normalize(query);
  const triggers = [
    "not breathing",
    "unconscious",
    "no pulse",
    "heart attack",
    "stroke",
    "choking",
    "cannot breathe",
    "can't breathe",
    "passed out",
    "fainted",
  ];
  const hasTrigger = triggers.some((t) => normalized.includes(t));

  const hasBleeding = normalized.includes("bleeding");
  const hasSevereBleeding =
    normalized.includes("severe bleeding") ||
    normalized.includes("heavy bleeding");

  const emergency =
    hasTrigger ||
    (hasBleeding && (hasSevereBleeding || normalized.includes("won't stop"))) ||
    normalized.includes("severe");

  if (!emergency) return "";
  return "Emergency detected: call emergency services immediately.";
}

function formatResult(entry, source, warning = "") {
  const dos = [...(entry.dos || [])];
  if (entry.severityGuidance && entry.severityGuidance.trim()) {
    dos.push(`Emergency guidance: ${entry.severityGuidance}`);
  }
  return {
    title: entry.title,
    steps: entry.steps || [],
    dos,
    donts: entry.donts || [],
    warning: warning || "",
    source,
  };
}

function findKnowledgeBaseMatch(query) {
  const normalized = normalize(query);
  if (!normalized) return null;

  const direct = knowledgeBase.find((item) =>
    item.keywords.some((k) => normalized.includes(normalize(k)))
  );
  if (direct) return direct;

  const fuzzy = fuse.search(normalized)[0];
  if (fuzzy?.score !== undefined && fuzzy.score <= 0.35) return fuzzy.item;
  return null;
}

export async function getFirstAidGuidance(query, targetLanguage = "English") {
  const warning = emergencyWarning(query);
  // Match knowledge base for English only mostly, but AI can translate
  const matched = findKnowledgeBaseMatch(query);
  if (matched && targetLanguage === "English") return formatResult(matched, "database", warning);

  const ai = await generateFirstAidAI(query, targetLanguage);
  if (ai) return formatResult(ai, "ai", warning);

  return {
    title: "General Emergency Guidance",
    steps: [
      "Ensure scene safety before helping.",
      "Check airway, breathing, and responsiveness.",
      "Call emergency services for serious symptoms.",
    ],
    dos: ["Stay with the person and monitor symptoms."],
    donts: ["Do not delay emergency help when symptoms are severe."],
    warning: warning || "",
    source: "database",
  };
}

export function getKnowledgeBaseTopics() {
  return knowledgeBase.map((item) => item.title);
}
