import { generateLLMSummary } from "./llmService.js";

// Uses a basic system prompt, calling out to the same AI provider
export async function generateChatResponse(message, history = [], context = {}, targetLanguage = "English") {
  const provider = process.env.AI_PROVIDER || "none";
  const apiKey = process.env.AI_API_KEY || "";
  const model = process.env.AI_MODEL || "gpt-4o-mini";

  if (!apiKey || provider === "none") {
    return "AI Provider is not configured. I cannot assist at the moment.";
  }

  const systemPrompt = `You are the MedSimplify AI Health Assistant. 
You provide intelligent, safe, and easily understood answers to health-related queries.
You must:
1. Speak simply, like a knowledgeable friend.
2. NEVER prescribe medication.
3. NEVER provide definitive diagnoses.
4. Always advise consulting a real doctor for severe issues.
If the user provides context like their recent report or prescription, use it to personalize the advice.

CRITICAL INSTRUCTION: You MUST reply in ${targetLanguage}. Use simple, clear language in ${targetLanguage}.

User Context: ${JSON.stringify(context)}
`;

  try {
    const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1/chat/completions";
    
    const messages = [
      { role: "system", content: systemPrompt },
      ...history.map(msg => ({ role: msg.role === 'user' ? 'user' : 'assistant', content: msg.content })),
      { role: "user", content: message }
    ];

    const response = await fetch(baseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.5,
        messages,
      }),
    });

    if (!response.ok) return "Sorry, I am having trouble connecting to my medical brain.";
    
    const data = await response.json();
    return data?.choices?.[0]?.message?.content || "I don't have an answer for that.";
  } catch (error) {
    return "Sorry, there was an error processing your request.";
  }
}
