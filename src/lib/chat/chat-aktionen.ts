"use server";

import { angemeldeteKennung } from "@/lib/anmeldung";
import { istUuid } from "@/lib/buchungen";
import { createClient } from "@/lib/supabase/server";
import { alsNachricht, pruefeText, type Nachricht } from "./nachrichten";

export type SendeErgebnis = { nachricht: Nachricht } | { fehler: "leer" | "zu_lang" | "abgemeldet" | "allgemein" };

// „Nachricht senden“ (INN-45). Die Nachricht geht nur in die Datenbank; von dort schickt ein Trigger sie
// in den privaten Kanal der Buchung. Wer schreiben darf, entscheidet Row Level Security.
export async function nachrichtSenden(buchungId: string, id: string, text: string): Promise<SendeErgebnis> {
  if (!istUuid(buchungId) || !istUuid(id) || typeof text !== "string") return { fehler: "allgemein" };
  const pruefung = pruefeText(text);
  if (pruefung) return { fehler: pruefung };

  if (!(await angemeldeteKennung())) return { fehler: "abgemeldet" };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("nachrichten")
    .insert({ id, buchung_id: buchungId, text: text.trim() })
    .select("id, absender_id, text, erstellt_am")
    .single();

  if (error) {
    // Dieselbe id noch einmal (z. B. „Noch einmal versuchen“, obwohl es geklappt hat): die gespeicherte lesen.
    if (error.code === "23505") {
      const { data: vorhanden } = await supabase
        .from("nachrichten")
        .select("id, absender_id, text, erstellt_am")
        .eq("id", id)
        .maybeSingle();
      const nachricht = alsNachricht(vorhanden);
      if (nachricht) return { nachricht };
    }
    console.error("Nachricht konnte nicht gespeichert werden:", error.code, error.message);
    return { fehler: "allgemein" };
  }

  const nachricht = alsNachricht(data);
  return nachricht ? { nachricht } : { fehler: "allgemein" };
}
