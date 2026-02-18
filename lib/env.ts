/**
 * Centralized, safe environment variable access with helpful errors.
 *
 * Note: `@/lib/*` resolves to the root `lib/` folder (see `tsconfig.json`).
 */

type RequiredEnv = {
  NEXT_PUBLIC_SUPABASE_URL: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY: string;

  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;

  AI_PROVIDER?: 'grok' | 'gemini';

  GROK_BASE_URL?: string;
  GROK_API_KEY?: string;
  GROK_MODEL?: string;

  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
};

const env: RequiredEnv = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',

  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,

  AI_PROVIDER: (process.env.AI_PROVIDER as 'grok' | 'gemini') || 'gemini',

  GROK_BASE_URL: process.env.GROK_BASE_URL,
  GROK_API_KEY: process.env.GROK_API_KEY,
  GROK_MODEL: process.env.GROK_MODEL || 'grok-2',

  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
};

export function requirePublicSupabaseEnv() {
  if (!env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_URL is required. Add it to your .env.local.'
    );
  }
  if (!env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_ANON_KEY is required. Add it to your .env.local.'
    );
  }
  return {
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function requireServerSupabaseEnv() {
  const url = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    throw new Error(
      'SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) is required for server-side usage.'
    );
  }
  if (!env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is required for server-side privileged operations.'
    );
  }
  return {
    url,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
  };
}

export const AI_ENV = {
  provider: env.AI_PROVIDER,
  grok: {
    baseUrl: env.GROK_BASE_URL || 'https://api.x.ai/v1',
    apiKey: env.GROK_API_KEY,
    model: env.GROK_MODEL || 'grok-2',
  },
  gemini: {
    apiKey: env.GEMINI_API_KEY,
    model: env.GEMINI_MODEL || 'gemini-1.5-flash',
  },
};

export function assertAIEnv(provider: 'grok' | 'gemini') {
  if (provider === 'grok') {
    if (!AI_ENV.grok.apiKey) throw new Error('GROK_API_KEY is required.');
    if (!AI_ENV.grok.baseUrl) throw new Error('GROK_BASE_URL is required.');
    if (!AI_ENV.grok.model) throw new Error('GROK_MODEL is required.');
  }
  if (provider === 'gemini') {
    if (!AI_ENV.gemini.apiKey) throw new Error('GEMINI_API_KEY is required.');
    if (!AI_ENV.gemini.model) throw new Error('GEMINI_MODEL is required.');
  }
}