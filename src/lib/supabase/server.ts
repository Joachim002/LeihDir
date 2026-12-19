import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Supabase auf dem Server (Seiten und Server Actions), Sitzung über Cookies (INN-42).
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // In Server-Komponenten darf man keine Cookies setzen; das erledigt der Proxy.
          }
        },
      },
    },
  );
}
