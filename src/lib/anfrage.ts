// Leihanfrage per Mail (INN-17): Datum und Uhrzeit für Wien, Prüfung der Felder, fertige mailto:-Adresse.
// Keine Datenbank, kein Mail-Dienst: Die Mail-App der Person schickt die Mail ab.

const ZEITZONE = "Europe/Vienna";

// Heutiges Datum in Wien als „2026-12-12“ (das Format des Datumsfelds).
export function heuteInWien(jetzt = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZEITZONE }).format(jetzt);
}

// Aktuelle Uhrzeit in Wien als „14:05“ (das Format des Uhrzeitfelds).
export function jetztInWien(jetzt = new Date()) {
  return new Intl.DateTimeFormat("de-AT", {
    timeZone: ZEITZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(jetzt);
}

// „2026-12-12“ → Datum um Mitternacht UTC, damit beim Formatieren kein Tag verrutscht.
function alsDatum(tag: string) {
  return new Date(`${tag}T00:00:00Z`);
}

function plusEinTag(tag: string) {
  const datum = alsDatum(tag);
  datum.setUTCDate(datum.getUTCDate() + 1);
  return datum.toISOString().slice(0, 10);
}

// Für den Betreff: „heute“, „morgen“ oder „Mo., 14. Dezember“.
export function tagKurz(tag: string, heute: string) {
  if (tag === heute) return "heute";
  if (tag === plusEinTag(heute)) return "morgen";
  return new Intl.DateTimeFormat("de-AT", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "long",
  }).format(alsDatum(tag));
}

// Für den Text der Mail: „Samstag, 12. Dezember 2026 (heute)“.
export function tagLang(tag: string, heute: string) {
  const datum = new Intl.DateTimeFormat("de-AT", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(alsDatum(tag));
  const kurz = tagKurz(tag, heute);
  return kurz === "heute" || kurz === "morgen" ? `${datum} (${kurz})` : datum;
}

export type AnfrageFelder = {
  abholtag: string;
  uhrzeit: string;
  name: string;
  email: string;
};

export type AnfrageFehler = Partial<Record<keyof AnfrageFelder, string>>;

const EMAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Prüft die Felder. Leeres Ergebnis = alles in Ordnung.
export function pruefeAnfrage(felder: AnfrageFelder, heute: string, jetzt: string): AnfrageFehler {
  const fehler: AnfrageFehler = {};

  if (!felder.abholtag || felder.abholtag < heute) {
    fehler.abholtag = "Wähle einen Abholtag ab heute.";
  }

  if (!felder.uhrzeit) {
    fehler.uhrzeit = "Wähle eine Uhrzeit.";
  } else if (felder.abholtag === heute && felder.uhrzeit <= jetzt) {
    fehler.uhrzeit = "Wähle eine Uhrzeit, die noch kommt.";
  }

  if (!felder.name.trim()) {
    fehler.name = "Gib deinen Namen an.";
  }

  if (!EMAIL_MUSTER.test(felder.email.trim())) {
    fehler.email = "Gib eine gültige E-Mail-Adresse an.";
  }

  return fehler;
}

// Fertige mailto:-Adresse mit Betreff und Text. Umlaute und Leerzeichen werden verschlüsselt,
// damit sie in jeder Mail-App richtig ankommen; Zeilenumbrüche als CRLF (%0D%0A).
export function anfrageMailto(empfaenger: string, geraetName: string, felder: AnfrageFelder, heute: string) {
  const betreff = `Leihanfrage: ${geraetName} – ${tagKurz(felder.abholtag, heute)}, ${felder.uhrzeit} Uhr`;
  const text = [
    `Gerät: ${geraetName}`,
    `Abholtag: ${tagLang(felder.abholtag, heute)}`,
    `Uhrzeit: ${felder.uhrzeit} Uhr`,
    `Name: ${felder.name.trim()}`,
    `E-Mail: ${felder.email.trim()}`,
    "",
    "Gesendet über LeihDir.",
  ].join("\r\n");

  return `mailto:${empfaenger}?subject=${encodeURIComponent(betreff)}&body=${encodeURIComponent(text)}`;
}
