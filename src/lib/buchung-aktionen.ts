"use server";

import { redirect } from "next/navigation";
import { heuteInWien, pruefeZeitraum } from "@/lib/anfrage";
import { anmeldenMitZiel, angemeldeteKennung } from "@/lib/anmeldung";
import { ladeGeraet } from "@/lib/geraete";
import { createClient } from "@/lib/supabase/server";

export type SendeStand = { fehler: string | null };

const MELDUNGEN: Record<string, string> = {
  zu_lang: "Höchstens 14 Tage. Wähle bitte einen kürzeren Zeitraum.",
  vergangenheit: "Dieser Zeitraum liegt in der Vergangenheit. Wähle bitte einen neuen.",
  zu_weit: "So weit im Voraus geht es nicht. Wähle bitte einen Zeitraum in den nächsten 3 Monaten.",
  zeitraum_ungueltig: "Dieser Zeitraum geht nicht. Wähle bitte einen neuen.",
  eigenes_geraet: "Das ist dein Gerät. Du kannst es nicht selbst anfragen.",
  geraet_fehlt: "Dieses Gerät gibt es nicht (mehr).",
};
const ALLGEMEIN = "Das hat nicht geklappt. Versuch es bitte gleich noch einmal.";

function text(daten: FormData, feld: string) {
  const wert = daten.get(feld);
  return typeof wert === "string" ? wert : "";
}

// „Anfrage senden“ (INN-44). Preis und verleihende Person bestimmt die Datenbank-Funktion anfrage_senden selbst.
export async function anfrageSenden(_vorher: SendeStand, daten: FormData): Promise<SendeStand> {
  const adresse = text(daten, "adresse");
  const von = text(daten, "von");
  const bis = text(daten, "bis");

  if (!/^[a-z0-9-]{2,60}$/.test(adresse)) return { fehler: MELDUNGEN.geraet_fehlt };

  const pruefung = pruefeZeitraum(von, bis, heuteInWien());
  if (pruefung) return { fehler: MELDUNGEN[pruefung] ?? MELDUNGEN.zeitraum_ungueltig };

  if (!(await angemeldeteKennung())) {
    redirect(anmeldenMitZiel(`/geraete/${adresse}/anfrage?von=${von}&bis=${bis}`));
  }

  const { geraet, fehler } = await ladeGeraet(adresse);
  if (fehler) return { fehler: ALLGEMEIN };
  if (!geraet) return { fehler: MELDUNGEN.geraet_fehlt };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("anfrage_senden", {
    p_geraet_id: geraet.id,
    p_von: von,
    p_bis: bis,
  });

  if (error || typeof data !== "string") {
    if (error?.code === "P0001" && MELDUNGEN[error.message]) return { fehler: MELDUNGEN[error.message] };
    console.error("Anfrage konnte nicht gesendet werden:", error);
    return { fehler: ALLGEMEIN };
  }

  redirect(`/buchungen/${data}`);
}
