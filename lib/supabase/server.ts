import { createClient } from "@supabase/supabase-js";

// Server-side only: use service role where absolutely necessary (e.g., scheduled jobs).
// NEVER expose SUPABASE_SERVICE_ROLE_KEY to the client.
export const supabaseServer = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);