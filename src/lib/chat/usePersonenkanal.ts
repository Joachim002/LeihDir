"use client";

import { useEffect, useEffectEvent } from "react";
import { createClient } from "@/lib/supabase/client";

// Die Zahl an „Meine Buchungen“ neu zählen (sendet der Chat nach „gelesen“, hört die Kopfzeile).
export const ZAHL_NEU = "leihdir:zahl";

export type PersonenMeldung = "neue_nachricht" | "buchung";

// Eigener privater Kanal „person:<id>“ (INN-47). Zuhören darf nur die Person selbst; senden nur die
// Datenbank. Darin steht nur, in welcher Buchung etwas Neues ist – kein Text, kein Name.
export function usePersonenkanal(ich: string | null, beiMeldung: (art: PersonenMeldung) => void) {
  const melden = useEffectEvent(beiMeldung);

  useEffect(() => {
    if (!ich) return;
    const supabase = createClient();
    let aktiv = true;
    const kanal = supabase
      .channel(`person:${ich}`, { config: { private: true } })
      .on("broadcast", { event: "neue_nachricht" }, () => melden("neue_nachricht"))
      .on("broadcast", { event: "buchung" }, () => melden("buchung"));

    (async () => {
      await supabase.realtime.setAuth();
      if (!aktiv) return;
      kanal.subscribe((status, fehler) => {
        if (status === "CHANNEL_ERROR") console.error("Personen-Kanal abgelehnt:", fehler?.message ?? status);
      });
    })();

    return () => {
      aktiv = false;
      supabase.removeChannel(kanal);
    };
  }, [ich]);
}
