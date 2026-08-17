// =============================================================
// GOOGLE GEMINI PROVIDER — ESM
// Calls Gemini REST API (free tier)
// Primary model: gemini-2.0-flash / gemini-1.5-flash-latest
// =============================================================

/**
 * @param {string} systemPrompt
 * @param {Array<{role: string, content: string}>} messages
 * @returns {Promise<string>} AI reply text
 */
export async function callGemini(systemPrompt, messages) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set');

  const geminiMessages = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const modelsToTry = [
    'gemini-2.0-flash',
    'gemini-1.5-flash-latest',
    'gemini-2.0-flash-lite',
    'gemini-1.5-pro'
  ];

  let lastError;
  for (const model of modelsToTry) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: geminiMessages,
          generationConfig: {
            maxOutputTokens: 400,
            temperature: 0.5
          }
        }),
        signal: AbortSignal.timeout(12000)
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Gemini model ${model} returned ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (content) return content.trim();
    } catch (err) {
      console.warn(`[callGemini] ${err.message}`);
      lastError = err;
    }
  }

  throw lastError || new Error('All Gemini models failed');
}
