import { createBrowserClient } from "@supabase/ssr";

// Supabase im Browser (INN-42). Nur der Publishable Key – die Daten schützt Row Level Security.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
