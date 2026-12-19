"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { alsNachricht, ANZAHL_LADEN, type Nachricht } from "./nachrichten";

export type Verbindung = "verbinde" | "verbunden" | "weg";

// Privater Kanal „buchung:<id>“ (INN-45). Zuhören dürfen nur die zwei Personen der Buchung (Regeln auf
// realtime.messages). Der Browser sendet hier nie selbst – neue Nachrichten schickt die Datenbank.
// Nach jedem (Wieder-)Verbinden liest der Hook die letzten Nachrichten neu, damit nichts fehlt.
// Ändert sich die Buchung (INN-46), meldet die Datenbank „UPDATE“; dann ruft der Hook beiAenderung auf.
// Der Inhalt der Meldung wird nie angezeigt – die Seite liest die Buchung neu aus der Datenbank.
// Ändert sich der Lesestand (INN-47), meldet die Datenbank „lesestand“; dann ruft der Hook beiLesestand auf.
export function useBuchungskanal(
  buchungId: string,
  beiNachrichten: (neue: Nachricht[]) => void,
  beiAenderung: () => void,
  beiLesestand?: (person: string, gelesenBis: string) => void,
): Verbindung {
  const [verbindung, setVerbindung] = useState<Verbindung>("verbinde");
  const melden = useEffectEvent(beiNachrichten);
  const geaendert = useEffectEvent(beiAenderung);
  const gelesen = useEffectEvent((person: string, bis: string) => beiLesestand?.(person, bis));

  useEffect(() => {
    const supabase = createClient();
    let aktiv = true;

    async function nachlesen(): Promise<boolean> {
      const { data, error } = await supabase
        .from("nachrichten")
        .select("id, absender_id, text, erstellt_am")
        .eq("buchung_id", buchungId)
        .order("erstellt_am", { ascending: false })
        .limit(ANZAHL_LADEN);
      if (!aktiv) return false;
      if (error) {
        console.error("Nachrichten konnten nicht nachgelesen werden:", error.message);
        return false;
      }
      melden((data ?? []).map(alsNachricht).filter((n): n is Nachricht => n !== null));
      return true;
    }

    const kanal = supabase
      .channel(`buchung:${buchungId}`, { config: { private: true } })
      .on("broadcast", { event: "INSERT" }, (nachricht) => {
        const neu = alsNachricht((nachricht.payload as { record?: unknown } | undefined)?.record);
        if (neu) melden([neu]);
      })
      .on("broadcast", { event: "UPDATE" }, () => geaendert())
      // Lesestand geändert (INN-47): nur Buchung, Person und Zeitpunkt, kein Text.
      .on("broadcast", { event: "lesestand" }, (meldung) => {
        const zeile = (meldung.payload as { record?: { person_id?: unknown; gelesen_bis?: unknown } } | undefined)?.record;
        if (typeof zeile?.person_id === "string" && typeof zeile.gelesen_bis === "string") {
          gelesen(zeile.person_id, zeile.gelesen_bis);
        }
      });
    let schonVerbunden = false;

    function offline() {
      setVerbindung("weg");
    }
    // Netz wieder da: Verpasstes nachlesen. Steht der Kanal noch, ist die Verbindung wieder in Ordnung;
    // sonst meldet sich der Kanal nach dem Neuverbinden selbst mit SUBSCRIBED.
    async function online() {
      if ((await nachlesen()) && aktiv && kanal.state === "joined") setVerbindung("verbunden");
      if (aktiv) geaendert();
    }
    window.addEventListener("offline", offline);
    window.addEventListener("online", online);

    (async () => {
      // Erst den Schlüssel der Anmeldung an Realtime geben, dann verbinden – sonst lehnt der private Kanal ab.
      await supabase.realtime.setAuth();
      if (!aktiv) return;
      kanal.subscribe((status, fehler) => {
        if (!aktiv) return;
        if (process.env.NODE_ENV === "development") console.info("Chat-Kanal:", status, fehler?.message ?? "");
        if (status === "SUBSCRIBED") {
          setVerbindung("verbunden");
          nachlesen();
          // Nach einem Neuverbinden könnte eine Änderung der Buchung verpasst sein.
          if (schonVerbunden) geaendert();
          schonVerbunden = true;
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setVerbindung("weg");
          if (status === "CHANNEL_ERROR") console.error("Chat-Kanal abgelehnt:", fehler?.message ?? status);
        }
      });
    })();

    return () => {
      aktiv = false;
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);
      supabase.removeChannel(kanal);
    };
  }, [buchungId]);

  return verbindung;
}
