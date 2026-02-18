/**
 * Grok (xAI) client using OpenAI-compatible chat completion API.
 * Endpoint: POST {GROK_BASE_URL}/chat/completions
 */
import { AI_ENV, assertAIEnv } from '@/lib/env';

export async function grokGenerateText(prompt: string): Promise<string> {
  assertAIEnv('grok');

  const res = await fetch(`${AI_ENV.grok.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${AI_ENV.grok.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: AI_ENV.grok.model,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Grok API error (${res.status}): ${text}`);
  }

  const data = await res.json();
  // Attempt to normalize different content shapes
  const choice = data?.choices?.[0];
  const message = choice?.message;

  if (!message) {
    throw new Error('Grok API: missing message in response.');
  }

  if (typeof message.content === 'string') {
    return message.content;
  }

  if (Array.isArray(message.content)) {
    // Some providers return array of segments. Join as text.
    return message.content.map((c: any) => c?.text ?? c?.content ?? '').join('');
  }

  // Fallback
  return String(message.content ?? '');
}