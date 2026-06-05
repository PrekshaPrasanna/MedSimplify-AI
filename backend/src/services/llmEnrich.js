export async function enrichMedicines(medicines) {
  const provider = process.env.AI_PROVIDER || "none";
  const apiKey = process.env.AI_API_KEY || "";
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  if (!apiKey || provider === "none") return medicines;

  const namesToEnrich = medicines.filter(m => !m.details || m.details === null).map(m => m.name);
  if (namesToEnrich.length === 0) return medicines;

  const systemPrompt = `You are a pharmacological database. Provide standard use and side effects for these medicines.
Return strict JSON:
{
  "results": {
    "medicineName": { "use": "...", "sideEffects": "..." }
  }
}`;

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
          { role: "user", content: `Medicines: ${namesToEnrich.join(", ")}` },
        ],
      }),
    });

    if (!response.ok) return medicines;
    const data = await response.json();
    const content = JSON.parse(data?.choices?.[0]?.message?.content || "{}");
    const results = content.results || {};

    return medicines.map(m => {
      if (m.details) return m;
      const found = results[m.name];
      if (found) {
        return { ...m, details: { name: m.name, use: found.use, sideEffects: found.sideEffects } };
      }
      return m;
    });
  } catch {
    return medicines;
  }
}
