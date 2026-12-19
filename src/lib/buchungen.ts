import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Buchungen aus der Datenbank (INN-44/45). Lesen dürfen nur die zwei Personen einer Buchung
// (Row Level Security) – für alle anderen gibt es die Buchung nicht.

export type BuchungStatus = "angefragt" | "vorgeschlagen" | "bestaetigt" | "abgelehnt" | "storniert";

export type Buchung = {
  id: string;
  von: string;
  bis: string;
  status: BuchungStatus;
  gesamtpreis: number | null;
  leiherId: string;
  verleiherId: string;
  geraetAdresse: string;
  geraetName: string;
  leiherName: string; // „Alex M.“
  verleiherName: string; // „Lukas M.“
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function istUuid(wert: unknown): wert is string {
  return typeof wert === "string" && UUID.test(wert);
}

const spalten =
  "id, von, bis, status, gesamtpreis, leiher_id, verleiher_id, erstellt_am, geraet:geraete(adresse, name), leiher:profile!buchungen_leiher_id_fkey(anzeigename), verleiher:profile!buchungen_verleiher_id_fkey(anzeigename)";

type Zeile = {
  id: string;
  von: string;
  bis: string;
  status: BuchungStatus;
  gesamtpreis: number | null;
  leiher_id: string;
  verleiher_id: string;
  geraet: { adresse: string; name: string } | null;
  leiher: { anzeigename: string } | null;
  verleiher: { anzeigename: string } | null;
};

function ausZeile(zeile: Zeile): Buchung | null {
  if (!zeile.geraet) return null;
  return {
    id: zeile.id,
    von: zeile.von,
    bis: zeile.bis,
    status: zeile.status,
    gesamtpreis: zeile.gesamtpreis,
    leiherId: zeile.leiher_id,
    verleiherId: zeile.verleiher_id,
    geraetAdresse: zeile.geraet.adresse,
    geraetName: zeile.geraet.name,
    leiherName: zeile.leiher?.anzeigename ?? "Jemand",
    verleiherName: zeile.verleiher?.anzeigename ?? "Die verleihende Person",
  };
}

// Eine Buchung; null, wenn es sie nicht gibt oder sie mich nichts angeht.
export const ladeBuchung = cache(async (nummer: string): Promise<Buchung | null> => {
  if (!istUuid(nummer)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("buchungen").select(spalten).eq("id", nummer).maybeSingle<Zeile>();
  if (error) console.error("Buchung konnte nicht geladen werden:", error);
  return data ? ausZeile(data) : null;
});

// Alle meine Buchungen, die neueste zuerst. null = Fehler beim Laden.
export async function ladeMeineBuchungen(): Promise<Buchung[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("buchungen")
    .select(spalten)
    .order("erstellt_am", { ascending: false })
    .returns<Zeile[]>();
  if (error) {
    console.error("Buchungen konnten nicht geladen werden:", error);
    return null;
  }
  return (data ?? []).map(ausZeile).filter((b): b is Buchung => b !== null);
}

export function istAbgesagt(status: BuchungStatus) {
  return status === "abgelehnt" || status === "storniert";
}

// „Lukas M.“ → „Lukas“
export function vorname(anzeigename: string) {
  return anzeigename.split(/\s+/)[0] || anzeigename;
}
