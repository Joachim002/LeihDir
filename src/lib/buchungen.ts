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
  geraetFoto: string;
  leiherName: string; // „Alex M.“
  verleiherName: string; // „Lukas M.“
  leiherStiege: string;
  verleiherStiege: string;
  // Terminvorschlag (INN-46)
  abholung: string | null;
  rueckgabe: string | null;
  treffpunkt: string | null;
  hinweis: string | null;
  vorgeschlagenAm: string | null;
  bestaetigtAm: string | null;
  abgesagtAm: string | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function istUuid(wert: unknown): wert is string {
  return typeof wert === "string" && UUID.test(wert);
}

const spalten =
  "id, von, bis, status, gesamtpreis, leiher_id, verleiher_id, erstellt_am, abholung, rueckgabe, treffpunkt, hinweis, vorgeschlagen_am, bestaetigt_am, abgesagt_am, geraet:geraete(adresse, name, foto), leiher:profile!buchungen_leiher_id_fkey(anzeigename, stiege), verleiher:profile!buchungen_verleiher_id_fkey(anzeigename, stiege)";

type Zeile = {
  id: string;
  von: string;
  bis: string;
  status: BuchungStatus;
  gesamtpreis: number | null;
  leiher_id: string;
  verleiher_id: string;
  abholung: string | null;
  rueckgabe: string | null;
  treffpunkt: string | null;
  hinweis: string | null;
  vorgeschlagen_am: string | null;
  bestaetigt_am: string | null;
  abgesagt_am: string | null;
  geraet: { adresse: string; name: string; foto: string } | null;
  leiher: { anzeigename: string; stiege: string } | null;
  verleiher: { anzeigename: string; stiege: string } | null;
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
    // Nur Bilder aus public/bilder/ (wie in geraete.ts), sonst ein Bild der Kategorie Werkzeug.
    geraetFoto: /^\/bilder\/[a-z0-9/_-]+\.(png|jpe?g|webp)$/.test(zeile.geraet.foto)
      ? zeile.geraet.foto
      : "/bilder/kategorien/werkzeug.png",
    leiherName: zeile.leiher?.anzeigename ?? "Jemand",
    verleiherName: zeile.verleiher?.anzeigename ?? "Die verleihende Person",
    leiherStiege: zeile.leiher?.stiege ?? "",
    verleiherStiege: zeile.verleiher?.stiege ?? "",
    abholung: zeile.abholung,
    rueckgabe: zeile.rueckgabe,
    treffpunkt: zeile.treffpunkt,
    hinweis: zeile.hinweis,
    vorgeschlagenAm: zeile.vorgeschlagen_am,
    bestaetigtAm: zeile.bestaetigt_am,
    abgesagtAm: zeile.abgesagt_am,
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

// Bin ich gerade dran? Verleihende Person bei „angefragt“, leihende Person bei „vorgeschlagen“.
export function binIchDran(buchung: Pick<Buchung, "status" | "leiherId" | "verleiherId">, ich: string) {
  if (buchung.status === "angefragt") return buchung.verleiherId === ich;
  if (buchung.status === "vorgeschlagen") return buchung.leiherId === ich;
  return false;
}

// Status in Worten, je nachdem, wer schaut.
export function statusInWorten(buchung: Pick<Buchung, "status" | "leiherId">, ich: string) {
  const ichLeihe = buchung.leiherId === ich;
  switch (buchung.status) {
    case "angefragt":
      return ichLeihe ? "Wartet auf einen Vorschlag" : "Wartet auf deinen Vorschlag";
    case "vorgeschlagen":
      return ichLeihe ? "Wartet auf deine Bestätigung" : "Wartet auf Bestätigung";
    case "bestaetigt":
      return "Bestätigt";
    default:
      return "Abgesagt";
  }
}

// „Lukas M.“ → „Lukas“
export function vorname(anzeigename: string) {
  return anzeigename.split(/\s+/)[0] || anzeigename;
}
