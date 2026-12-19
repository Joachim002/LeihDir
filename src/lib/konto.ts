// Regeln rund ums Konto (INN-42) – gelten im Browser und auf dem Server gleich.

export const STIEGEN = ["Stiege 1", "Stiege 2", "Stiege 3"] as const;
export type Stiege = (typeof STIEGEN)[number];

export const PASSWORT_MINDESTENS = 8;

export const MELDUNGEN = {
  anmeldungFalsch: "E-Mail-Adresse oder Passwort stimmen nicht.",
  emailFehlt: "Bitte gib deine E-Mail-Adresse ein.",
  emailUngueltig: "Bitte gib eine gültige E-Mail-Adresse ein, zum Beispiel name@beispiel.at.",
  emailVergeben: "Mit dieser E-Mail-Adresse gibt es schon ein Konto.",
  passwortFehlt: "Bitte gib dein Passwort ein.",
  passwortKurz: "Das Passwort braucht mindestens 8 Zeichen.",
  nameFehlt: "Bitte gib deinen Vor- und Nachnamen ein.",
  nameLang: "Der Name darf höchstens 60 Zeichen haben.",
  stiegeFehlt: "Bitte wähle deine Stiege.",
  zuOft: "Zu viele Versuche. Warte bitte eine Minute und versuch es dann noch einmal.",
  allgemein: "Das hat nicht geklappt. Versuch es bitte gleich noch einmal.",
} as const;

// „Alex Muster“ → „Alex M.“; nur ein Wort → das Wort selbst.
export function anzeigenameAus(name: string): string {
  const teile = name.trim().split(/\s+/).filter(Boolean);
  if (teile.length === 0) return "";
  const vorname = teile[0].slice(0, 36);
  if (teile.length === 1) return vorname;
  const nachname = teile[teile.length - 1];
  return `${vorname} ${nachname.charAt(0).toUpperCase()}.`;
}

// „Alex M.“ → „AM“
export function initialenAus(anzeigename: string): string {
  return anzeigename
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((teil) => teil.charAt(0).toUpperCase())
    .join("");
}

// Nur eigene Adressen wie „/profil“ – nie „//fremd.at“, „https://…“ oder Tricks mit Steuerzeichen
// (Browser entfernen Tabulatoren, aus „/<Tab>/fremd.at“ würde „//fremd.at“). Darum nur einfache Zeichen.
const EIGENER_PFAD = /^\/(?![/\\])[A-Za-z0-9\-._~/?=&%]*$/;

export function sicheresZiel(weiter: unknown): string {
  if (typeof weiter !== "string" || weiter.length > 200) return "/profil";
  return EIGENER_PFAD.test(weiter) ? weiter : "/profil";
}

const EMAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type AnmeldeFehler = Partial<Record<"email" | "passwort" | "formular", string>>;
export type RegistrierFehler = Partial<Record<"name" | "email" | "passwort" | "stiege" | "formular", string>>;

export function pruefeAnmeldung(email: string, passwort: string): AnmeldeFehler {
  const fehler: AnmeldeFehler = {};
  if (!email.trim()) fehler.email = MELDUNGEN.emailFehlt;
  if (!passwort) fehler.passwort = MELDUNGEN.passwortFehlt;
  return fehler;
}

export function pruefeRegistrierung(felder: {
  name: string;
  email: string;
  passwort: string;
  stiege: string;
}): RegistrierFehler {
  const fehler: RegistrierFehler = {};
  const name = felder.name.trim();
  if (anzeigenameAus(name).length < 2) fehler.name = MELDUNGEN.nameFehlt;
  else if (name.length > 60) fehler.name = MELDUNGEN.nameLang;

  const email = felder.email.trim();
  if (!email) fehler.email = MELDUNGEN.emailFehlt;
  else if (!EMAIL_MUSTER.test(email) || email.length > 254) fehler.email = MELDUNGEN.emailUngueltig;

  if (felder.passwort.length < PASSWORT_MINDESTENS) fehler.passwort = MELDUNGEN.passwortKurz;
  if (!STIEGEN.includes(felder.stiege as Stiege)) fehler.stiege = MELDUNGEN.stiegeFehlt;
  return fehler;
}
