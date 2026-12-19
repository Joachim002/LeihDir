"use server";

import { angemeldeteKennung } from "@/lib/anmeldung";
import { istUuid } from "@/lib/buchungen";
import { createClient } from "@/lib/supabase/server";
import {
  MELDUNG_REIHENFOLGE,
  MELDUNG_TAG,
  MELDUNG_TREFFPUNKT,
  MELDUNG_TREFFPUNKT_LANG,
  MELDUNG_HINWEIS_LANG,
  pruefeVorschlag,
  wienZuIso,
  type Vorschlag,
  type VorschlagFehler,
} from "@/lib/termin";

// Terminvorschlag, Absage, Bestätigung (INN-46). Den Status ändern nur die Funktionen der Datenbank;
// sie prüfen selbst, wer ruft und in welchem Status die Buchung gerade ist.

export type AktionsErgebnis = { ok: true } | { ok: false; meldung: string; felder?: VorschlagFehler };

const MELDUNGEN: Record<string, string> = {
  nicht_angemeldet: "Du bist nicht mehr angemeldet. Lade die Seite bitte neu.",
  buchung_fehlt: "Diese Buchung gibt es nicht.",
  nicht_erlaubt: "Das darf bei dieser Buchung nur die andere Person.",
  schon_bestaetigt: "Der Termin ist schon bestätigt.",
  abgesagt: "Diese Anfrage ist schon abgesagt.",
  kein_vorschlag: "Es gibt noch keinen Terminvorschlag.",
  status_falsch: "Das geht bei dieser Buchung gerade nicht.",
};
const FELDER: Record<string, VorschlagFehler> = {
  zeit_fehlt: { abholZeit: "Wähle eine Uhrzeit." },
  rueckgabe_vor_abholung: { rueckZeit: MELDUNG_REIHENFOLGE },
  ausserhalb_zeitraum: { abholTag: MELDUNG_TAG },
  treffpunkt_fehlt: { treffpunkt: MELDUNG_TREFFPUNKT },
  treffpunkt_zu_lang: { treffpunkt: MELDUNG_TREFFPUNKT_LANG },
  hinweis_zu_lang: { hinweis: MELDUNG_HINWEIS_LANG },
};
const ALLGEMEIN = "Das hat nicht geklappt. Versuch es bitte gleich noch einmal.";
const PRUEFEN = "Bitte prüf die markierten Felder.";

function fehlerAus(error: { code?: string; message: string } | null): AktionsErgebnis {
  if (error?.code === "P0001") {
    if (MELDUNGEN[error.message]) return { ok: false, meldung: MELDUNGEN[error.message] };
    if (FELDER[error.message]) return { ok: false, meldung: PRUEFEN, felder: FELDER[error.message] };
  }
  console.error("Aktion an der Buchung fehlgeschlagen:", error?.code, error?.message);
  return { ok: false, meldung: ALLGEMEIN };
}

function alsText(wert: unknown) {
  return typeof wert === "string" ? wert : "";
}

export async function terminVorschlagen(buchungId: string, eingabe: Vorschlag): Promise<AktionsErgebnis> {
  if (!istUuid(buchungId)) return { ok: false, meldung: MELDUNGEN.buchung_fehlt };
  if (!(await angemeldeteKennung())) return { ok: false, meldung: MELDUNGEN.nicht_angemeldet };

  const werte: Vorschlag = {
    abholTag: alsText(eingabe?.abholTag),
    abholZeit: alsText(eingabe?.abholZeit),
    rueckTag: alsText(eingabe?.rueckTag),
    rueckZeit: alsText(eingabe?.rueckZeit),
    treffpunkt: alsText(eingabe?.treffpunkt),
    hinweis: alsText(eingabe?.hinweis),
  };

  // Den Zeitraum liest der Server selbst (Row Level Security: nur die zwei Personen sehen ihn).
  const supabase = await createClient();
  const { data: buchung } = await supabase.from("buchungen").select("von, bis").eq("id", buchungId).maybeSingle();
  if (!buchung) return { ok: false, meldung: MELDUNGEN.buchung_fehlt };

  const felder = pruefeVorschlag(werte, buchung.von, buchung.bis);
  if (Object.keys(felder).length > 0) return { ok: false, meldung: PRUEFEN, felder };

  const { error } = await supabase.rpc("termin_vorschlagen", {
    p_buchung_id: buchungId,
    p_abholung: wienZuIso(werte.abholTag, werte.abholZeit),
    p_rueckgabe: wienZuIso(werte.rueckTag, werte.rueckZeit),
    p_treffpunkt: werte.treffpunkt.trim(),
    p_hinweis: werte.hinweis.trim(),
  });
  return error ? fehlerAus(error) : { ok: true };
}

export async function anfrageAbsagen(buchungId: string): Promise<AktionsErgebnis> {
  if (!istUuid(buchungId)) return { ok: false, meldung: MELDUNGEN.buchung_fehlt };
  if (!(await angemeldeteKennung())) return { ok: false, meldung: MELDUNGEN.nicht_angemeldet };
  const supabase = await createClient();
  const { error } = await supabase.rpc("anfrage_absagen", { p_buchung_id: buchungId });
  return error ? fehlerAus(error) : { ok: true };
}

export async function terminBestaetigen(buchungId: string): Promise<AktionsErgebnis> {
  if (!istUuid(buchungId)) return { ok: false, meldung: MELDUNGEN.buchung_fehlt };
  if (!(await angemeldeteKennung())) return { ok: false, meldung: MELDUNGEN.nicht_angemeldet };
  const supabase = await createClient();
  const { error } = await supabase.rpc("termin_bestaetigen", { p_buchung_id: buchungId });
  return error ? fehlerAus(error) : { ok: true };
}

// Zahl an „Meine Buchungen“: Buchungen, bei denen ich dran bin. Abfrage auf dem Server unter RLS.
export async function zahlOffeneBuchungen(): Promise<number> {
  const ich = await angemeldeteKennung();
  if (!ich) return 0;
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("buchungen")
    .select("id", { count: "exact", head: true })
    .or(`and(verleiher_id.eq.${ich},status.eq.angefragt),and(leiher_id.eq.${ich},status.eq.vorgeschlagen)`);
  if (error) {
    console.error("Offene Buchungen konnten nicht gezählt werden:", error.message);
    return 0;
  }
  return count ?? 0;
}
