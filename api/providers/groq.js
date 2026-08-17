// =============================================================
// GROQ PROVIDER — ESM
// Calls Groq's OpenAI-compatible API
// Active models: llama-3.3-70b-specdec, llama3-70b-8192, deepseek-r1-distill-llama-70b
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
    'llama-3.3-70b-specdec',
    'llama3-70b-8192',
    'deepseek-r1-distill-llama-70b',
    'qwen-2.5-coder-32b',
    'llama-3.1-70b-versatile'
  ];

  const errors = [];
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
        throw new Error(`[Groq:${model}] HTTP ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (content) return content.trim();
    } catch (err) {
      console.warn(`[callGroq] ${err.message}`);
      errors.push(err.message);
    }
  }

  throw new Error(errors.join(' | '));
}
