import { AI_ENV } from '@/lib/env';
import { grokGenerateText } from './grok';
import { geminiGenerateText } from './gemini';

export type AIProvider = 'grok' | 'gemini';

export async function aiGenerateText(prompt: string, provider?: AIProvider): Promise<string> {
  const selected = provider || AI_ENV.provider || 'gemini';

  switch (selected) {
    case 'grok':
      return grokGenerateText(prompt);
    case 'gemini':
      return geminiGenerateText(prompt);
    default:
      throw new Error(`Unknown AI provider: ${selected}`);
  }
}