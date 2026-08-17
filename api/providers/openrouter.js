// =============================================================
// OPENROUTER PROVIDER — ESM
// Calls OpenRouter active models
// =============================================================

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

/**
 * @param {string} systemPrompt
 * @param {Array<{role: string, content: string}>} messages
 * @returns {Promise<string>} AI reply text
 */
export async function callOpenRouter(systemPrompt, messages) {
  const apiKey = process.env.openrouterkey || process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY is not set');

  const modelsToTry = [
    'openrouter/auto',
    'google/gemini-2.0-flash-lite-001:free',
    'meta-llama/llama-3.1-8b-instruct:free',
    'meta-llama/llama-3.3-70b-instruct',
    'deepseek/deepseek-r1',
    'qwen/qwen-2.5-7b-instruct'
  ];

  const errors = [];
  for (const model of modelsToTry) {
    try {
      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://www.jeganbaskar.in',
          'X-Title': 'Jegan Portfolio AI'
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          max_tokens: 400,
          temperature: 0.5
        }),
        signal: AbortSignal.timeout(15000)
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`[OpenRouter:${model}] HTTP ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (content) return content.trim();
    } catch (err) {
      console.warn(`[callOpenRouter] ${err.message}`);
      errors.push(err.message);
    }
  }

  throw new Error(errors.join(' | '));
}
