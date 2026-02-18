import { geminiGenerateText } from './gemini';

export type AIProvider = 'gemini';

export async function aiGenerateText(prompt: string, provider?: AIProvider): Promise<string> {
  // only gemini supported for now
  return geminiGenerateText(prompt);
}