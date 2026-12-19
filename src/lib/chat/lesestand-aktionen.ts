"use server";

import { angemeldeteKennung } from "@/lib/anmeldung";
import { istUuid } from "@/lib/buchungen";
import { createClient } from "@/lib/supabase/server";
import { zahlOffeneBuchungen } from "@/lib/termin-aktionen";

// Lesestand (INN-47). Den Zeitpunkt „gelesen bis“ setzt die Datenbank selbst; wer ihn setzen darf,
// entscheidet Row Level Security (nur die zwei Personen der Buchung, nur den eigenen Lesestand).
export async function chatGelesen(buchungId: string): Promise<boolean> {
  if (!istUuid(buchungId)) return false;
  if (!(await angemeldeteKennung())) return false;
  const supabase = await createClient();
  const { error } = await supabase.rpc("chat_gelesen", { p_buchung_id: buchungId });
  if (error) {
    console.error("Lesestand konnte nicht gespeichert werden:", error.code, error.message);
    return false;
  }
  return true;
}

// Zahl an „Meine Buchungen“: ungelesene Nachrichten plus Buchungen, bei denen ich dran bin.
export async function zahlFuerMeineBuchungen(): Promise<number> {
  if (!(await angemeldeteKennung())) return 0;
  const supabase = await createClient();
  const [offen, ungelesen] = await Promise.all([zahlOffeneBuchungen(), supabase.rpc("meine_ungelesenen")]);
  if (ungelesen.error) console.error("Ungelesene konnten nicht gezählt werden:", ungelesen.error.message);
  return offen + (typeof ungelesen.data === "number" ? ungelesen.data : 0);
}
