import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// Geräte aus der Datenbank (Tabelle „geraete“, INN-43). Lesen geht ohne Anmeldung.
// Die Reihenfolge in der App ist die Spalte „reihenfolge“.

export type Kategorie = "Werkzeug" | "Technik" | "Haushalt" | "Outdoor" | "Sport" | "Garten";

export type Geraet = {
  id: string;
  besitzerId: string;
  name: string;
  adresse: string; // Teil der URL: /geraete/<adresse>
  kategorie: Kategorie;
  ort: string;
  preisProTag: number | null; // ganze Euro; null = „Preis auf Anfrage“
  verleiht: string;
  beispiel: boolean; // true = Beispielgerät, false = echtes Gerät
  foto: string;
  beschreibung: string;
  zubehoer: string[];
  suchwoerter: string[];
};

const spalten =
  "id, besitzer_id, adresse, name, kategorie, ort, preis_pro_tag, verleiht, beispiel, foto, beschreibung, zubehoer, suchwoerter";

type Zeile = {
  id: string;
  besitzer_id: string;
  adresse: string;
  name: string;
  kategorie: Kategorie;
  ort: string;
  preis_pro_tag: number | null;
  verleiht: string;
  beispiel: boolean;
  foto: string;
  beschreibung: string;
  zubehoer: string[];
  suchwoerter: string[];
};

// Nur Bilder aus dem eigenen Ordner public/bilder/. Eine fremde Adresse in der Datenbank
// würde die Seite für alle abstürzen lassen; dann zeigt die App das Bild der Kategorie.
function sicheresFoto(zeile: Zeile) {
  if (/^\/bilder\/[a-z0-9/_-]+\.(png|jpe?g|webp)$/.test(zeile.foto)) return zeile.foto;
  return kategorien.find((k) => k.name === zeile.kategorie)?.bild ?? "/bilder/kategorien/werkzeug.png";
}

function ausZeile(zeile: Zeile): Geraet {
  return {
    id: zeile.id,
    besitzerId: zeile.besitzer_id,
    name: zeile.name,
    adresse: zeile.adresse,
    kategorie: zeile.kategorie,
    ort: zeile.ort,
    preisProTag: zeile.preis_pro_tag,
    verleiht: zeile.verleiht,
    beispiel: zeile.beispiel,
    foto: sicheresFoto(zeile),
    beschreibung: zeile.beschreibung,
    zubehoer: zeile.zubehoer,
    suchwoerter: zeile.suchwoerter,
  };
}

// Alle Geräte in der Reihenfolge der App. null = Datenbank nicht erreichbar (Fehler steht im Server-Log).
export const ladeGeraete = cache(async (): Promise<Geraet[] | null> => {
  // Außerhalb von try: cookies() meldet Next.js so, dass die Seite bei jedem Aufruf neu entsteht.
  const supabase = await createClient();
  try {
    const { data, error } = await supabase
      .from("geraete")
      .select(spalten)
      .order("reihenfolge", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw error;
    return (data as Zeile[]).map(ausZeile);
  } catch (fehler) {
    console.error("Geräte konnten nicht geladen werden:", fehler);
    return null;
  }
});

// Ein Gerät über seine Adresse. geraet: null = gibt es nicht; fehler: true = Datenbank nicht erreichbar.
export const ladeGeraet = cache(
  async (adresse: string): Promise<{ geraet: Geraet | null; fehler: boolean }> => {
    const supabase = await createClient();
    try {
      const { data, error } = await supabase.from("geraete").select(spalten).eq("adresse", adresse).maybeSingle();
      if (error) throw error;
      return { geraet: data ? ausZeile(data as Zeile) : null, fehler: false };
    } catch (fehler) {
      console.error(`Gerät „${adresse}“ konnte nicht geladen werden:`, fehler);
      return { geraet: null, fehler: true };
    }
  },
);

// Die sechs Kategorien mit Bild und Adresse (/kategorien/<adresse>).
export const kategorien: { name: Kategorie; adresse: string; bild: string }[] = [
  { name: "Werkzeug", adresse: "werkzeug", bild: "/bilder/kategorien/werkzeug.png" },
  { name: "Technik", adresse: "technik", bild: "/bilder/kategorien/technik.png" },
  { name: "Haushalt", adresse: "haushalt", bild: "/bilder/kategorien/haushalt.png" },
  { name: "Outdoor", adresse: "outdoor", bild: "/bilder/kategorien/outdoor.png" },
  { name: "Sport", adresse: "sport", bild: "/bilder/kategorien/sport.png" },
  { name: "Garten", adresse: "garten", bild: "/bilder/kategorien/garten.png" },
];

export function geraetAdresse(geraet: Geraet) {
  return `/geraete/${geraet.adresse}`;
}

export function zeitraumAdresse(geraet: Geraet, von?: string, bis?: string) {
  const basis = `${geraetAdresse(geraet)}/zeitraum`;
  return von && bis ? `${basis}?von=${von}&bis=${bis}` : basis;
}

export function anfrageAdresse(geraet: Geraet, von: string, bis: string) {
  return `${geraetAdresse(geraet)}/anfrage?von=${von}&bis=${bis}`;
}

// 8 → „8 € / Tag“; null → „Preis auf Anfrage“ (Karten, Im Fokus, Kategorien)
export function preisText(geraet: Geraet) {
  return geraet.preisProTag === null ? "Preis auf Anfrage" : `${geraet.preisProTag} € / Tag`;
}

// 8 → { betrag: "8 €", einheit: "pro Tag" }; null → { betrag: "Preis auf Anfrage" } (Geräteseite, Anfrage)
export function preisTeile(geraet: Geraet): { betrag: string; einheit?: string } {
  return geraet.preisProTag === null
    ? { betrag: "Preis auf Anfrage" }
    : { betrag: `${geraet.preisProTag} €`, einheit: "pro Tag" };
}

// „Lukas M.“ → „Lukas“
export function vorname(geraet: Geraet) {
  return geraet.verleiht.split(" ")[0];
}

// Suche: findet Teile von Name, Kategorie und Suchwörtern, Groß-/Kleinschreibung egal.
export function sucheGeraete(geraete: Geraet[], begriff: string) {
  const gesucht = begriff.trim().toLocaleLowerCase("de");
  if (!gesucht) return geraete;
  return geraete.filter((geraet) =>
    [geraet.name, geraet.kategorie, ...geraet.suchwoerter].some((text) =>
      text.toLocaleLowerCase("de").includes(gesucht),
    ),
  );
}
