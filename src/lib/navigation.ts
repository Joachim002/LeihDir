// Adressen der App (aus INN-14), damit Kopf- und Fußzeile dieselben nutzen.

// konto: Link wechselt je nach Anmeldung zwischen „Anmelden“ und „Mein Profil“ (INN-42).
export type NavLink = { label: string; href: string; konto?: true };

export const hauptnavigation: NavLink[] = [
  { label: "Entdecken", href: "/kategorien" },
  { label: "So funktioniert’s", href: "/so-funktionierts" },
  { label: "Über uns", href: "/ueber-uns" },
  { label: "Sicherheit", href: "/sicherheit" },
];

export const fussnavigation: { titel: string; links: NavLink[] }[] = [
  {
    titel: "Entdecken",
    links: [
      { label: "Kategorien", href: "/kategorien" },
      { label: "Werkzeuge", href: "/kategorien/werkzeug" },
    ],
  },
  {
    titel: "Leihen",
    links: [
      { label: "So funktioniert’s", href: "/so-funktionierts" },
      { label: "Meine Buchungen", href: "/buchungen" },
    ],
  },
  {
    titel: "LeihDir",
    links: [
      { label: "Über uns", href: "/ueber-uns" },
      { label: "Anmelden", href: "/anmelden", konto: true },
      { label: "Sicherheit & Hilfe", href: "/sicherheit" },
    ],
  },
];

// Ist der Link die Seite, auf der ich gerade bin (oder eine Unterseite davon)?
export function istAktiv(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
