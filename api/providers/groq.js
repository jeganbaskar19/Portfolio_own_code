// =============================================================
// GROQ PROVIDER — ESM
// Calls Groq's OpenAI-compatible API (free tier)
// Primary model: llama-3.3-70b-versatile with auto-fallbacks
// =============================================================

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

/**
 * @param {string} systemPrompt
 * @param {Array<{role: string, content: string}>} messages
 * @returns {Promise<string>} AI reply text
 */
export async function callGroq(systemPrompt, messages) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is not set');

  const modelsToTry = [
    process.env.AI_MODEL,
    'llama-3.3-70b-versatile',
    'llama3-70b-8192',
    'gemma2-9b-it',
    'llama-3.2-3b-preview',
    'llama-3.1-8b-instant'
  ].filter(Boolean);

  let lastError;
  for (const model of modelsToTry) {
    try {
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          max_tokens: 250,
          temperature: 0.5,
          stream: false
        }),
        signal: AbortSignal.timeout(12000)
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Groq model ${model} returned ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (content) return content.trim();
    } catch (err) {
      console.warn(`[callGroq] ${err.message}`);
      lastError = err;
    }
  }

  throw lastError || new Error('All Groq models failed');
}
