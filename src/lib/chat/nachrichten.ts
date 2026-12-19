// Nachrichten im Chat einer Buchung (INN-45) – Regeln, die im Browser und auf dem Server gleich gelten.
// Dieselben Grenzen prüft die Datenbank noch einmal (Tabelle „nachrichten“).

export const HOECHSTENS_ZEICHEN = 1000;
export const ANZAHL_LADEN = 50;

export type Nachricht = {
  id: string;
  absender_id: string;
  text: string;
  erstellt_am: string;
};

export const MELDUNG_ZU_LANG = "Höchstens 1000 Zeichen.";

export type TextFehler = "leer" | "zu_lang";

export function pruefeText(text: string): TextFehler | null {
  const sauber = text.trim();
  if (!sauber) return "leer";
  if (sauber.length > HOECHSTENS_ZEICHEN) return "zu_lang";
  return null;
}

// Uhrzeit in Wien, „14:02“.
const UHRZEIT = new Intl.DateTimeFormat("de-AT", {
  timeZone: "Europe/Vienna",
  hour: "2-digit",
  minute: "2-digit",
});

export function uhrzeit(zeitpunkt: string) {
  return UHRZEIT.format(new Date(zeitpunkt));
}

// Eine Nachricht aus dem Kanal oder der Datenbank prüfen, bevor sie angezeigt wird.
export function alsNachricht(wert: unknown): Nachricht | null {
  if (!wert || typeof wert !== "object") return null;
  const z = wert as Record<string, unknown>;
  if (
    typeof z.id !== "string" ||
    typeof z.absender_id !== "string" ||
    typeof z.text !== "string" ||
    typeof z.erstellt_am !== "string"
  ) {
    return null;
  }
  return { id: z.id, absender_id: z.absender_id, text: z.text, erstellt_am: z.erstellt_am };
}
