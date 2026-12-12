// Die zehn Geräte aus INN-15 – fest im Code (Slice 1, keine Datenbank).
// Die Reihenfolge hier ist die Reihenfolge in der App.

export type Kategorie = "Werkzeug" | "Technik" | "Haushalt" | "Outdoor" | "Sport" | "Garten";

export type Geraet = {
  name: string;
  adresse: string; // Teil der URL: /geraete/<adresse>
  kategorie: Kategorie;
  ort: string;
  preis: string;
  verleiht: string;
  beispiel: boolean; // true = Beispielgerät, false = echtes Gerät
  foto: string;
  beschreibung: string;
  zubehoer: string[];
  suchwoerter: string[];
};

export const geraete: Geraet[] = [
  {
    name: "Bosch Akkuschrauber",
    adresse: "akkuschrauber",
    kategorie: "Werkzeug",
    ort: "Stiege 2",
    preis: "8 € / Tag",
    verleiht: "Lukas M.",
    beispiel: false,
    foto: "/bilder/geraete/akkuschrauber.png",
    beschreibung: "Für dein nächstes Heimwerkerprojekt: bohrt und schraubt in Holz und Wand.",
    zubehoer: ["2 Akkus", "Ladegerät", "Bohrer- und Bit-Set"],
    suchwoerter: ["bohrmaschine", "bohrer", "akkubohrer", "akkuschrauber", "schrauber", "bosch"],
  },
  {
    name: "Sony Alpha Kamera",
    adresse: "kamera",
    kategorie: "Technik",
    ort: "Stiege 1",
    preis: "15 € / Tag",
    verleiht: "Julia S.",
    beispiel: true,
    foto: "/bilder/geraete/kamera.png",
    beschreibung: "Für Fotos und Videos vom Wochenende.",
    zubehoer: ["Objektiv 28–70 mm", "Akku", "Tasche"],
    suchwoerter: ["kamera", "foto", "fotoapparat", "video"],
  },
  {
    name: "SUP-Board",
    adresse: "sup-board",
    kategorie: "Sport",
    ort: "Stiege 3",
    preis: "20 € / Tag",
    verleiht: "Daniel K.",
    beispiel: true,
    foto: "/bilder/geraete/sup-board.png",
    beschreibung: "Aufblasbares Board für einen Tag am Wasser.",
    zubehoer: ["Paddel", "Pumpe", "Leash"],
    suchwoerter: ["sup", "stand-up-paddle", "paddel", "board"],
  },
  {
    name: "Beamer",
    adresse: "beamer",
    kategorie: "Technik",
    ort: "Stiege 1",
    preis: "12 € / Tag",
    verleiht: "Julia S.",
    beispiel: true,
    foto: "/bilder/geraete/beamer.png",
    beschreibung: "Für den Filmabend im Hof oder im Wohnzimmer.",
    zubehoer: ["HDMI-Kabel", "Fernbedienung"],
    suchwoerter: ["beamer", "projektor", "kino", "film"],
  },
  {
    name: "Handkreissäge",
    adresse: "handkreissaege",
    kategorie: "Werkzeug",
    ort: "Stiege 1",
    preis: "Preis auf Anfrage",
    verleiht: "Julia S.",
    beispiel: true,
    foto: "/bilder/geraete/handkreissaege.png",
    beschreibung: "Für gerade Schnitte in Holzplatten und Brettern.",
    zubehoer: ["Sägeblatt für Holz", "Parallelanschlag"],
    suchwoerter: ["kreissäge", "säge", "holz"],
  },
  {
    name: "Stichsäge",
    adresse: "stichsaege",
    kategorie: "Werkzeug",
    ort: "Stiege 2",
    preis: "Preis auf Anfrage",
    verleiht: "Lukas M.",
    beispiel: true,
    foto: "/bilder/geraete/stichsaege.png",
    beschreibung: "Für Kurven und Ausschnitte in Holz und Kunststoff.",
    zubehoer: ["3 Sägeblätter für Holz und Metall"],
    suchwoerter: ["säge", "ausschnitt", "kurven"],
  },
  {
    name: "Winkelschleifer",
    adresse: "winkelschleifer",
    kategorie: "Werkzeug",
    ort: "Stiege 1",
    preis: "Preis auf Anfrage",
    verleiht: "Julia S.",
    beispiel: true,
    foto: "/bilder/geraete/winkelschleifer.png",
    beschreibung: "Zum Trennen und Schleifen von Metall und Stein.",
    zubehoer: ["Trennscheibe", "Schleifscheibe", "Schutzbrille"],
    suchwoerter: ["flex", "schleifen", "trennen"],
  },
  {
    name: "Küchenmaschine",
    adresse: "kuechenmaschine",
    kategorie: "Haushalt",
    ort: "Stiege 1",
    preis: "Preis auf Anfrage",
    verleiht: "Julia S.",
    beispiel: true,
    foto: "/bilder/geraete/kuechenmaschine.png",
    beschreibung: "Knetet und rührt Teig für Brot, Pizza und Kuchen.",
    zubehoer: ["Rührschüssel", "Schneebesen", "Knethaken"],
    suchwoerter: ["mixer", "rührgerät", "kneten", "backen"],
  },
  {
    name: "Zelt",
    adresse: "zelt",
    kategorie: "Outdoor",
    ort: "Stiege 3",
    preis: "Preis auf Anfrage",
    verleiht: "Daniel K.",
    beispiel: true,
    foto: "/bilder/geraete/zelt.png",
    beschreibung: "Kuppelzelt für zwei bis drei Personen.",
    zubehoer: ["Gestänge", "Heringe", "Packsack"],
    suchwoerter: ["camping", "festival", "zelten"],
  },
  {
    name: "Pflanzen & Garten",
    adresse: "garten",
    kategorie: "Garten",
    ort: "Stiege 3",
    preis: "Preis auf Anfrage",
    verleiht: "Daniel K.",
    beispiel: true,
    foto: "/bilder/geraete/garten.png",
    beschreibung: "Große Grünpflanze im Topf – als Deko auf Zeit für dein Fest.",
    zubehoer: ["Übertopf", "Untersetzer"],
    suchwoerter: ["pflanze", "deko", "topf"],
  },
];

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

export function findeGeraet(adresse: string) {
  return geraete.find((geraet) => geraet.adresse === adresse);
}

export function anfrageAdresse(geraet: Geraet) {
  return `${geraetAdresse(geraet)}/anfrage`;
}

// „8 € / Tag“ → { betrag: "8 €", einheit: "pro Tag" }; „Preis auf Anfrage“ → { betrag: "Preis auf Anfrage" }
export function preisTeile(geraet: Geraet): { betrag: string; einheit?: string } {
  const [betrag, einheit] = geraet.preis.split(" / ");
  return einheit ? { betrag, einheit: `pro ${einheit}` } : { betrag };
}

// „Lukas M.“ → „Lukas“
export function vorname(geraet: Geraet) {
  return geraet.verleiht.split(" ")[0];
}

// Suche: findet Teile von Name, Kategorie und Suchwörtern, Groß-/Kleinschreibung egal.
export function sucheGeraete(begriff: string) {
  const gesucht = begriff.trim().toLocaleLowerCase("de");
  if (!gesucht) return geraete;
  return geraete.filter((geraet) =>
    [geraet.name, geraet.kategorie, ...geraet.suchwoerter].some((text) =>
      text.toLocaleLowerCase("de").includes(gesucht),
    ),
  );
}
