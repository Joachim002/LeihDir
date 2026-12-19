// Terminvorschlag (INN-46): Zeiten in Wien, Prüfung des Formulars, Texte für Karte und Status.
// Dieselben Regeln prüft die Funktion termin_vorschlagen in der Datenbank noch einmal.

import { alsDatum, plusTage } from "@/lib/anfrage";

const ZEITZONE = "Europe/Vienna";

export const HOECHSTENS_TREFFPUNKT = 200;
export const HOECHSTENS_HINWEIS = 300;

const TEILE = new Intl.DateTimeFormat("en-US", {
  timeZone: ZEITZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

function teileInWien(zeitpunkt: number) {
  const t = Object.fromEntries(TEILE.formatToParts(new Date(zeitpunkt)).map((p) => [p.type, p.value]));
  return {
    jahr: Number(t.year),
    monat: Number(t.month),
    tag: Number(t.day),
    stunde: Number(t.hour),
    minute: Number(t.minute),
    sekunde: Number(t.second),
  };
}

// Abstand Wien zu UTC in Millisekunden zu diesem Zeitpunkt (Winterzeit 1 h, Sommerzeit 2 h).
function abstand(zeitpunkt: number) {
  const t = teileInWien(zeitpunkt);
  return Date.UTC(t.jahr, t.monat - 1, t.tag, t.stunde, t.minute, t.sekunde) - Math.floor(zeitpunkt / 1000) * 1000;
}

const UHRZEIT_MUSTER = /^([01]\d|2[0-3]):[0-5]\d$/;

export function istUhrzeit(wert: unknown): wert is string {
  return typeof wert === "string" && UHRZEIT_MUSTER.test(wert);
}

// „2026-12-04“ + „17:00“ in Wien → Zeitpunkt als ISO-Text (UTC).
export function wienZuIso(tag: string, uhrzeit: string) {
  const [jahr, monat, t] = tag.split("-").map(Number);
  const [stunde, minute] = uhrzeit.split(":").map(Number);
  const geraten = Date.UTC(jahr, monat - 1, t, stunde, minute);
  const erster = geraten - abstand(geraten);
  return new Date(geraten - abstand(erster)).toISOString();
}

function zweistellig(zahl: number) {
  return String(zahl).padStart(2, "0");
}

// Zeitpunkt → Tag und Uhrzeit in Wien, z. B. { tag: "2026-12-04", uhrzeit: "17:00" }.
export function inWien(iso: string) {
  const t = teileInWien(new Date(iso).getTime());
  return {
    tag: `${t.jahr}-${zweistellig(t.monat)}-${zweistellig(t.tag)}`,
    uhrzeit: `${zweistellig(t.stunde)}:${zweistellig(t.minute)}`,
  };
}

// Fest wie im Figma („Fr.“); Intl liefert je nach Sprache „Fr“ oder „Fr.“.
const WOCHENTAGE = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];

// „2026-12-04“ → „Fr., 04.12.“
export function tagKurz(tag: string) {
  const [, monat, t] = tag.split("-");
  return `${WOCHENTAGE[alsDatum(tag).getUTCDay()]}, ${t}.${monat}.`;
}

// Zeitpunkt → „Fr., 04.12. · 17:00 Uhr“ (Karte im Chat)
export function terminKurz(iso: string) {
  const { tag, uhrzeit } = inWien(iso);
  return `${tagKurz(tag)} · ${uhrzeit} Uhr`;
}

// Zeitpunkt → „Fr., 04.12.2026 · 17:00 Uhr“ (bestätigte Buchung)
export function terminLang(iso: string) {
  const { tag, uhrzeit } = inWien(iso);
  return `${tagKurz(tag)}${tag.slice(0, 4)} · ${uhrzeit} Uhr`;
}

// Alle Tage des Zeitraums, für die Auswahl im Formular.
export function tageImZeitraum(von: string, bis: string) {
  const tage: string[] = [];
  for (let tag = von; tag <= bis && tage.length < 31; tag = plusTage(tag, 1)) tage.push(tag);
  return tage;
}

export type Vorschlag = {
  abholTag: string;
  abholZeit: string;
  rueckTag: string;
  rueckZeit: string;
  treffpunkt: string;
  hinweis: string;
};

export type VorschlagFeld = keyof Vorschlag;
export type VorschlagFehler = Partial<Record<VorschlagFeld, string>>;

export const MELDUNG_UHRZEIT = "Wähle eine Uhrzeit.";
export const MELDUNG_TAG = "Wähle einen Tag im angefragten Zeitraum.";
export const MELDUNG_TREFFPUNKT = "Gib einen Treffpunkt an.";
export const MELDUNG_REIHENFOLGE = "Die Rückgabe muss nach der Abholung liegen.";
export const MELDUNG_TREFFPUNKT_LANG = `Höchstens ${HOECHSTENS_TREFFPUNKT} Zeichen.`;
export const MELDUNG_HINWEIS_LANG = `Höchstens ${HOECHSTENS_HINWEIS} Zeichen.`;

// Fehler je Feld; ein leeres Objekt heißt: alles in Ordnung.
export function pruefeVorschlag(werte: Vorschlag, von: string, bis: string): VorschlagFehler {
  const fehler: VorschlagFehler = {};
  const tagOk = (tag: string) => /^\d{4}-\d{2}-\d{2}$/.test(tag) && tag >= von && tag <= bis;

  if (!tagOk(werte.abholTag)) fehler.abholTag = MELDUNG_TAG;
  if (!istUhrzeit(werte.abholZeit)) fehler.abholZeit = MELDUNG_UHRZEIT;
  if (!tagOk(werte.rueckTag)) fehler.rueckTag = MELDUNG_TAG;
  if (!istUhrzeit(werte.rueckZeit)) fehler.rueckZeit = MELDUNG_UHRZEIT;

  const treffpunkt = werte.treffpunkt.trim();
  if (!treffpunkt) fehler.treffpunkt = MELDUNG_TREFFPUNKT;
  else if (treffpunkt.length > HOECHSTENS_TREFFPUNKT) fehler.treffpunkt = MELDUNG_TREFFPUNKT_LANG;
  if (werte.hinweis.trim().length > HOECHSTENS_HINWEIS) fehler.hinweis = MELDUNG_HINWEIS_LANG;

  if (!fehler.abholTag && !fehler.abholZeit && !fehler.rueckTag && !fehler.rueckZeit) {
    const abholung = `${werte.abholTag}T${werte.abholZeit}`;
    const rueckgabe = `${werte.rueckTag}T${werte.rueckZeit}`;
    if (rueckgabe <= abholung) fehler.rueckZeit = MELDUNG_REIHENFOLGE;
  }
  return fehler;
}
