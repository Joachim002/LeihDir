// Zeitraum einer Anfrage (INN-44): Datum in Wien, Tage zählen, Prüfung, Texte für Kalender und Übersicht.
// Dieselben Grenzen prüft die Funktion anfrage_senden in der Datenbank noch einmal.

const ZEITZONE = "Europe/Vienna";

export const HOECHSTENS_TAGE = 14;
export const VORLAUF_MONATE = 3;

// Heutiges Datum in Wien als „2026-12-12“.
export function heuteInWien(jetzt = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZEITZONE }).format(jetzt);
}

// „2026-12-12“ → Datum um Mitternacht UTC, damit beim Formatieren kein Tag verrutscht.
export function alsDatum(tag: string) {
  return new Date(`${tag}T00:00:00Z`);
}

function alsTag(datum: Date) {
  return datum.toISOString().slice(0, 10);
}

export function plusTage(tag: string, anzahl: number) {
  const datum = alsDatum(tag);
  datum.setUTCDate(datum.getUTCDate() + anzahl);
  return alsTag(datum);
}

// Wie in der Datenbank: 30. November + 3 Monate = 28. Februar (Monatsende, nicht 2. März).
export function plusMonate(tag: string, anzahl: number) {
  const [jahr, monat, t] = tag.split("-").map(Number);
  const ziel = new Date(Date.UTC(jahr, monat - 1 + anzahl, 1));
  const letzterTag = new Date(Date.UTC(ziel.getUTCFullYear(), ziel.getUTCMonth() + 1, 0)).getUTCDate();
  ziel.setUTCDate(Math.min(t, letzterTag));
  return alsTag(ziel);
}

// Letzter Tag, der sich noch anfragen lässt.
export function letzterBuchbarerTag(heute: string) {
  return plusMonate(heute, VORLAUF_MONATE);
}

// Tage einschließlich: 4. bis 8. = 5 Tage.
export function anzahlTage(von: string, bis: string) {
  return Math.round((alsDatum(bis).getTime() - alsDatum(von).getTime()) / 86_400_000) + 1;
}

const TAG_MUSTER = /^\d{4}-\d{2}-\d{2}$/;

export function istTag(wert: unknown): wert is string {
  return typeof wert === "string" && TAG_MUSTER.test(wert) && alsTag(alsDatum(wert)) === wert;
}

export type ZeitraumFehler = "fehlt" | "vergangenheit" | "zu_lang" | "zu_weit";

// null = Zeitraum ist in Ordnung.
export function pruefeZeitraum(von: unknown, bis: unknown, heute: string): ZeitraumFehler | null {
  if (!istTag(von) || !istTag(bis) || bis < von) return "fehlt";
  if (von < heute) return "vergangenheit";
  if (anzahlTage(von, bis) > HOECHSTENS_TAGE) return "zu_lang";
  if (bis > letzterBuchbarerTag(heute)) return "zu_weit";
  return null;
}

// Gesamtpreis in ganzen Euro; null = „Preis auf Anfrage“.
export function gesamtpreis(preisProTag: number | null, tage: number) {
  return preisProTag === null ? null : preisProTag * tage;
}

// 40 → „40,00 €“
export function euro(betrag: number) {
  return `${new Intl.NumberFormat("de-AT", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(betrag)} €`;
}

export function tageText(tage: number) {
  return tage === 1 ? "1 Tag" : `${tage} Tage`;
}

function teile(tag: string) {
  const [jahr, monat, t] = tag.split("-").map(Number);
  return { jahr, monat, t };
}

function zweistellig(zahl: number) {
  return String(zahl).padStart(2, "0");
}

function monatsname(tag: string) {
  return new Intl.DateTimeFormat("de-AT", { timeZone: "UTC", month: "long" }).format(alsDatum(tag));
}

// „04.12.2026“
export function datumKurz(tag: string) {
  const { jahr, monat, t } = teile(tag);
  return `${zweistellig(t)}.${zweistellig(monat)}.${jahr}`;
}

// Karte: „04.–08.12.2026“, „28.11.–03.12.2026“, „28.12.2026–03.01.2027“, ein Tag „04.12.2026“.
export function zeitraumKurz(von: string, bis: string) {
  if (von === bis) return datumKurz(von);
  const a = teile(von);
  const b = teile(bis);
  if (a.jahr !== b.jahr) return `${datumKurz(von)}–${datumKurz(bis)}`;
  if (a.monat !== b.monat) return `${zweistellig(a.t)}.${zweistellig(a.monat)}.–${datumKurz(bis)}`;
  return `${zweistellig(a.t)}.–${datumKurz(bis)}`;
}

// Kalender und Übersicht: „04.–08. Dezember 2026“, „28. November – 03. Dezember 2026“, ein Tag „04. Dezember 2026“.
export function zeitraumLang(von: string, bis: string) {
  const a = teile(von);
  const b = teile(bis);
  const ende = `${zweistellig(b.t)}. ${monatsname(bis)} ${b.jahr}`;
  if (von === bis) return ende;
  if (a.jahr !== b.jahr) return `${zweistellig(a.t)}. ${monatsname(von)} ${a.jahr} – ${ende}`;
  if (a.monat !== b.monat) return `${zweistellig(a.t)}. ${monatsname(von)} – ${ende}`;
  return `${zweistellig(a.t)}.–\u2060${ende}`;
}

// „\u2060“ verhindert den Zeilenumbruch nach dem Strich.
// Seite danach: „4.–8. Dezember“, „28. November – 3. Dezember“, ein Tag „4. Dezember“.
export function zeitraumFliesstext(von: string, bis: string) {
  const a = teile(von);
  const b = teile(bis);
  const ende = `${b.t}. ${monatsname(bis)}`;
  if (von === bis) return ende;
  if (a.monat !== b.monat || a.jahr !== b.jahr) return `${a.t}. ${monatsname(von)} – ${ende}`;
  return `${a.t}.–\u2060${ende}`;
}
