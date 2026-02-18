import { NextResponse } from 'next/server';
import { aiGenerateText, type AIProvider } from '@/lib/ai';

export const runtime = 'nodejs'; // Ensure server runtime

export async function POST(req: Request) {
  try {
    const { prompt, provider } = await req.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Invalid prompt' }, { status: 400 });
    }

    const text = await aiGenerateText(prompt, provider as AIProvider | undefined);
    return NextResponse.json({ text });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message ?? 'Unknown error' }, { status: 500 });
  }
}