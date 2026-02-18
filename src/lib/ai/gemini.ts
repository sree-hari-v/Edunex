/**
 * Gemini client via @google/generative-ai
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AI_ENV, assertAIEnv } from '@/lib/env';

export async function geminiGenerateText(prompt: string): Promise<string> {
  assertAIEnv('gemini');

  const genAI = new GoogleGenerativeAI(AI_ENV.gemini.apiKey!);
  const model = genAI.getGenerativeModel({ model: AI_ENV.gemini.model! });

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  return text;
}