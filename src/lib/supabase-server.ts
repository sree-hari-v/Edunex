import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { requireServerSupabaseEnv } from '@/lib/env';

/**
 * Server-only Supabase client for route handlers, server actions, RSC.
 */
const { url, serviceRoleKey } = requireServerSupabaseEnv();

export const supabaseServer: SupabaseClient = createClient(url, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});