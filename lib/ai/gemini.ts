import { GoogleGenerativeAI } from '@google/generative-ai';
import { AI_ENV, assertAIEnv } from '@/lib/env';

export async function geminiGenerateText(prompt: string): Promise<string> {
  assertAIEnv('gemini');

  const genAI = new GoogleGenerativeAI(AI_ENV.gemini.apiKey!);
  const model = genAI.getGenerativeModel({ model: AI_ENV.gemini.model! });

  const result = await model.generateContent(prompt);
  return result.response.text();
}

// keep the API route import working
export async function callGemini(prompt: string): Promise<string> {
  return geminiGenerateText(prompt);
}