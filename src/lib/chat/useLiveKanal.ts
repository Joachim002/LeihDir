"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

const SIGNAL_ABSTAND = 2000; // höchstens ein „schreibt“-Signal alle 2 Sekunden
const SCHREIBT_DAUER = 3000; // Zeile verschwindet 3 Sekunden nach dem letzten Signal

// Zweiter privater Kanal „buchung:<id>:live“ (INN-47): Hier senden die zwei Personen selbst –
// nur „schreibt“ und wer da ist (Presence), jeweils nur mit der Kennung, nie mit Text oder E-Mail.
// Zuhören und senden dürfen nur die zwei Personen der Buchung (Regeln auf realtime.messages).
export function useLiveKanal(buchungId: string, ich: string, andere: string) {
  const [online, setOnline] = useState(false);
  const [schreibt, setSchreibt] = useState(false);
  const kanalRef = useRef<RealtimeChannel | null>(null);
  const zuletztGesendet = useRef(0);
  const ausblenden = useRef<number | undefined>(undefined);

  useEffect(() => {
    const supabase = createClient();
    let aktiv = true;
    const kanal = supabase
      .channel(`buchung:${buchungId}:live`, { config: { private: true, presence: { key: ich } } })
      // Nur der Gesamtstand zählt; mehrere Tabs derselben Person liegen unter derselben Kennung.
      .on("presence", { event: "sync" }, () => {
        setOnline(Object.prototype.hasOwnProperty.call(kanal.presenceState(), andere));
      })
      .on("broadcast", { event: "schreibt" }, (meldung) => {
        if ((meldung.payload as { user_id?: unknown } | undefined)?.user_id !== andere) return;
        setSchreibt(true);
        window.clearTimeout(ausblenden.current);
        ausblenden.current = window.setTimeout(() => setSchreibt(false), SCHREIBT_DAUER);
      });

    (async () => {
      await supabase.realtime.setAuth();
      if (!aktiv) return;
      kanal.subscribe(async (status, fehler) => {
        if (!aktiv) return;
        if (status === "SUBSCRIBED") {
          kanalRef.current = kanal;
          await kanal.track({ user_id: ich });
        } else if (status === "CHANNEL_ERROR") {
          console.error("Live-Kanal abgelehnt:", fehler?.message ?? status);
        }
        if (status !== "SUBSCRIBED") setOnline(false);
      });
    })();

    return () => {
      aktiv = false;
      kanalRef.current = null;
      window.clearTimeout(ausblenden.current);
      supabase.removeChannel(kanal);
    };
  }, [buchungId, ich, andere]);

  // Beim Tippen aufrufen; gedrosselt auf ein Signal alle 2 Sekunden.
  const tippe = useCallback(() => {
    const kanal = kanalRef.current;
    const jetzt = Date.now();
    if (!kanal || jetzt - zuletztGesendet.current < SIGNAL_ABSTAND) return;
    zuletztGesendet.current = jetzt;
    void kanal.send({ type: "broadcast", event: "schreibt", payload: { user_id: ich } });
  }, [ich]);

  // Nachricht der anderen Person ist da: Zeile sofort weg.
  const schreibtVorbei = useCallback(() => {
    window.clearTimeout(ausblenden.current);
    setSchreibt(false);
  }, []);

  return { online, schreibt, tippe, schreibtVorbei };
}
