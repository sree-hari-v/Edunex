'use client';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { requirePublicSupabaseEnv } from '@/lib/env';

/**
 * Browser Supabase client for client components.
 */
const { url, anonKey } = requirePublicSupabaseEnv();

export const supabase: SupabaseClient = createClient(url, anonKey);