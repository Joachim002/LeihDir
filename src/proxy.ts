import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Nur „Mein Profil“ braucht eine Anmeldung (INN-42). Hier wird die Sitzung aufgefrischt
// und ohne Anmeldung zur Anmeldung weitergeleitet. Die Daten schützt Row Level Security.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
          Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    const ziel = request.nextUrl.clone();
    ziel.pathname = "/anmelden";
    ziel.search = "?weiter=/profil";
    const umleitung = NextResponse.redirect(ziel);
    // Aufgeräumte Cookies (z. B. abgelaufene Sitzung) mitgeben.
    response.cookies.getAll().forEach((cookie) => umleitung.cookies.set(cookie));
    return umleitung;
  }

  return response;
}

export const config = {
  matcher: ["/profil"],
};
