// Removed static env reads
function withMedicalGuardrails(summary, simplified) {
  return {
    shortSummary: summary,
    simplifiedExplanation: simplified,
    disclaimer:
      "This explanation is educational and not a diagnosis. Always confirm treatment decisions with a licensed clinician.",
  };
}

export async function generateLLMSummary(rawText, eli10 = false, targetLanguage = "English") {
  const provider = process.env.AI_PROVIDER || "none";
  const apiKey = process.env.AI_API_KEY || "";
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  if (!apiKey || provider === "none") return null;
  if (!rawText?.trim()) return null;

  const systemPrompt =
    "You are a medical document simplification assistant. Extract structured medical test data from the raw report text and provide plain-language explanations. Keep output factual and educational. Never diagnose or prescribe. If data is messy, do your best to structure it accurately.";
  const userPrompt = `
Analyze this medical report.
- Extract any measurable values, reference ranges, and flags (e.g. HIGH/LOW).
- Provide a concise summary of the overall report.
- Provide a simplified explanation of what the results mean.
- ELI10 mode: ${eli10 ? "explain it like I am a 10 year old child" : "explain it clearly to a layperson"}.
- CRITICAL: Summarize and explain this medical report in ${targetLanguage} in a simple and clear way. All generated text values (summary, explanation, warnings, testName, and unit) must be strictly translated into ${targetLanguage}. Do not output any English text unless the target language is English.

Return strict JSON matching this structure:
{
  "shortSummary": "string",
  "simplifiedExplanation": "string",
  "extractedValues": [
    {
      "testName": "string",
      "value": "number",
      "unit": "string",
      "flag": "string (high/low/normal)",
      "referenceRange": { "min": "number", "max": "number", "unit": "string" }
    }
  ],
  "warnings": ["string explaining abnormal values in plain English"]
}

Report Text:
${rawText.slice(0, 12000)}
`;

  try {
    const baseUrl =
      process.env.AI_BASE_URL || "https://api.openai.com/v1/chat/completions";
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content);
    return {
      shortSummary: parsed.shortSummary || "Summary unavailable.",
      simplifiedExplanation: parsed.simplifiedExplanation || "Explanation unavailable.",
      extractedValues: Array.isArray(parsed.extractedValues) ? parsed.extractedValues : [],
      warnings: Array.isArray(parsed.warnings) ? parsed.warnings : [],
      disclaimer: "This explanation is educational and not a diagnosis. Always confirm treatment decisions with a licensed clinician."
    };
  } catch {
    return null;
  }
}

export async function extractPrescriptionWithLLM(file, targetLanguage = "English") {
  const provider = process.env.AI_PROVIDER || "none";
  const apiKey = process.env.AI_API_KEY || "";
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  if (!apiKey || provider === "none" || !file) return null;

  const systemPrompt = "You are an expert pharmacological data extractor specialized in reading extremely messy, cursive, and handwritten medical prescriptions. You must extract the medications prescribed. If the handwriting is sloppy or letters are illegible, use your extensive medical knowledge to infer the most likely medicine name based on partial letters, typical dosages, and common drug combinations. CRITICAL: Translate all medical abbreviations and jargon (e.g. 'SOS', 'OD', 'BD', 'TDS') into simple, easy-to-understand plain English for a layperson (e.g. 'As needed', 'Once a day', 'Twice a day', 'Three times a day'). Do not output any medical abbreviations. Output strict JSON only.";
  const promptText = `
The following document is likely a handwritten medical prescription. The handwriting may be very sloppy, cursive, and difficult to decipher. 
Please carefully read and extract the prescribed medicines. 
Identify the medicine name, dosage, frequency, and specific instructions (e.g. before/after meals). Also provide general uses and common side effects.
If a medicine name is hard to read, look at its dosage and frequency to make an educated medical guess of the exact pharmaceutical name.
Translate ALL medical jargon (like SOS, OD) into completely plain words.

CRITICAL INSTRUCTION FOR MULTI-LANGUAGE: 
Explain the prescription in ${targetLanguage}. Use simple, clear language. 
All generated fields like 'name', 'dosage', 'timings', 'instructions', 'plainLanguage', 'use', and 'sideEffects' MUST be translated entirely into ${targetLanguage}. Do not keep medicine names or dosages in English if the target language is different.

Return strict JSON matching this structure:
{
  "medicines": [
    {
      "name": "string",
      "dosage": "string (e.g. 500mg, 1 tablet)",
      "timings": "string (plain english e.g. Once a day, As needed)",
      "timesPerDay": "number (integer, how many times a day to take it. use 0 if it is 'as needed' or SOS)",
      "instructions": "string (e.g. Before meals, After meals)",
      "plainLanguage": "string (e.g. Take 1 tablet in the morning after meals)",
      "details": {
        "use": "string (what is it typically used for)",
        "sideEffects": "string (common side effects)"
      }
    }
  ]
}
`;

  let userMessageContent;

  if (file.mimetype && file.mimetype.startsWith("image/")) {
    const base64Image = file.buffer.toString("base64");
    const dataUrl = `data:${file.mimetype};base64,${base64Image}`;
    userMessageContent = [
      { type: "text", text: promptText },
      { type: "image_url", image_url: { url: dataUrl, detail: "high" } }
    ];
  } else {
    // If it's not an image, it might be a PDF or text that was already parsed
    const { extractTextFromFile } = await import("./fileParser.js");
    const rawText = await extractTextFromFile(file);
    userMessageContent = promptText + "\n\nPrescription Text:\n" + rawText.slice(0, 5000);
  }

  try {
    const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1/chat/completions";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    
    const response = await fetch(baseUrl, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessageContent },
        ],
      }),
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errBody = await response.text();
      console.error("OpenAI API Error:", response.status, errBody);
      return null;
    }
    const data = await response.json();
    let textContent = data?.choices?.[0]?.message?.content || "{}";
    textContent = textContent.replace(/```json/gi, "").replace(/```/g, "").trim();
    const content = JSON.parse(textContent);
    return Array.isArray(content.medicines) ? content.medicines : null;
  } catch (error) {
    console.error("LLM Extraction Exception:", error);
    return null;
  }
}

export async function generateFirstAidAI(query, targetLanguage = "English") {
  const provider = process.env.AI_PROVIDER || "none";
  const apiKey = process.env.AI_API_KEY || "";
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  if (!apiKey || provider === "none") return null;
  if (!query?.trim()) return null;

  const systemPrompt = `You are a medical first aid assistant. Provide:
1. Step-by-step first aid instructions
2. Do's and Don'ts
3. When to seek emergency help

Keep responses:
- Clear
- Safe
- Easy to understand
- No risky or unverified advice`;

  const userPrompt = `
User situation: "${query}"

CRITICAL: Generate all First Aid guidance strictly in ${targetLanguage}. Use clear, easy-to-understand wording without complex medical jargon.

Return strict JSON:
{
  "title": "Detected Issue",
  "steps": ["..."],
  "dos": ["..."],
  "donts": ["..."],
  "severityGuidance": "When to seek emergency help"
}
`;

  try {
    const baseUrl =
      process.env.AI_BASE_URL || "https://api.openai.com/v1/chat/completions";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) return null;
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content);
    return {
      title: parsed.title || "General First Aid Guidance",
      steps: Array.isArray(parsed.steps) ? parsed.steps : [],
      dos: Array.isArray(parsed.dos) ? parsed.dos : [],
      donts: Array.isArray(parsed.donts) ? parsed.donts : [],
      severityGuidance:
        parsed.severityGuidance || "Seek emergency care if symptoms worsen quickly.",
    };
  } catch {
    return null;
  }
}

export async function translateJSONWithLLM(data, targetLanguage) {
  if (!data || targetLanguage === "English") return data;
  
  const provider = process.env.AI_PROVIDER || "none";
  const apiKey = process.env.AI_API_KEY || "";
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  if (!apiKey || provider === "none") return data;

  const systemPrompt = "You are a helpful translation assistant. Translate the string values in the provided JSON array or object into the target language. Preserve the JSON keys perfectly. Do not change any keys. Only translate the text values.";
  const userPrompt = `Target Language: ${targetLanguage}\n\nTranslate the values of this JSON:\n\n${JSON.stringify(data)}`;

  try {
    const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1/chat/completions";
    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) return data;
    const result = await response.json();
    const content = result?.choices?.[0]?.message?.content;
    if (!content) return data;
    return JSON.parse(content);
  } catch (error) {
    return data;
  }
}
