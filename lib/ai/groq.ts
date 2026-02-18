/**
 * Groq client using OpenAI-compatible chat completion API.
 *
 * This is intentionally fetch-based to avoid depending on SDK typings during
 * Next.js TypeScript builds.
 */

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

export async function groqGenerateText(prompt: string, model = 'llama-3.1-8b-instant'): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not configured');

  const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    }),
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json?.error?.message || (typeof json === 'string' ? json : JSON.stringify(json));
    throw new Error(`Groq error (${res.status}): ${msg}`);
  }

  const text = json?.choices?.[0]?.message?.content;
  if (!text) throw new Error('Groq: Empty response');
  return text;
}