import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browser: SupabaseClient | undefined;

/** Browser client. The session lives in localStorage and refreshes itself. */
export function supabase() {
  browser ??= createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
  return browser;
}
