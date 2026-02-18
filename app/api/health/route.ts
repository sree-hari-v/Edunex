import { NextResponse } from 'next/server';
import { requirePublicSupabaseEnv } from '@/lib/env';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const pub = requirePublicSupabaseEnv();
    return NextResponse.json({
      ok: true,
      supabasePublicConfigured: Boolean(pub?.url && pub?.anonKey),
    });
  } catch (err: any) {
    return NextResponse.json({
      ok: false,
      error: err?.message ?? 'Unknown error',
    }, { status: 500 });
  }
}