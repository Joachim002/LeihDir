import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Wer ist angemeldet? Die Kennung aus der geprüften Sitzung (getClaims), sonst null.
export const angemeldeteKennung = cache(async (): Promise<string | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const sub = data?.claims?.sub;
  return typeof sub === "string" ? sub : null;
});

// Adresse der Anmeldung, die danach genau hierher zurückführt (Zeitraum in der Adresse bleibt erhalten).
export function anmeldenMitZiel(ziel: string) {
  return `/anmelden?weiter=${encodeURIComponent(ziel)}`;
}

// Vorname einer Person aus ihrem Profil („Lukas M.“ → „Lukas“). Profile lesen nur Angemeldete.
export async function ladeVorname(kennung: string): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("profile").select("anzeigename").eq("id", kennung).maybeSingle();
  return data?.anzeigename ? String(data.anzeigename).split(/\s+/)[0] : null;
}
