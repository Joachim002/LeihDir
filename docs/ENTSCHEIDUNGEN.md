# Entscheidungen

> Hier hält Claude fest, was im Projekt festgelegt wurde, damit es in späteren Sessions noch gilt.
> Format: Datum — Entscheidung — Grund

- 2026-10-08 — Stack: Next.js + Tailwind + Supabase + Vercel — Kursvorgabe
- 2026-10-08 — Sprache der Oberfläche: Deutsch — Zielgruppe NDU-Studierende
- 2026-12-12 — Leihanfrage per `mailto:`-Link (INN-17): „Mail-App öffnen“ öffnet eine fertige Mail an die verleihende Person; kein Mail-Dienst, kein Schlüssel, keine Datenbank. Empfänger in `NEXT_PUBLIC_LEIHANFRAGE_EMPFAENGER` (`.env.local` und Vercel, Production und Preview), in der App sichtbar — entschieden von Markus, für Slice 1 reicht das
- 2026-12-19 — Supabase-Projekt `LeihDir` (Projekt-ID `hmrqsndecreervxqmpnv`, Region Frankfurt `eu-central-1`, Organisation „Joachim002's Org“, Plan Free); `.mcp.json` zeigt mit `project_ref` darauf — Setup-Block INN-42, Schritt 1 und 2
- 2026-12-12 — Login mit E-Mail und Passwort über Supabase Auth, ohne Bestätigungsmail und ohne „Passwort vergessen“; Stöbern ohne Konto, Anfragen nur mit Konto; bis Impressum und Datenschutz stehen, nur Testkonten — Entscheidung Markus, 12.12.
- 2026-12-12 — Pakete @supabase/supabase-js und @supabase/ssr (0.12.x); Sitzung über Cookies, Prüfung auf dem Server mit getClaims() — Entscheidung Markus, 12.12.
- 2026-12-12 — Anfragen und Nachrichten liegen in der Datenbank; kein Mail-Dienst, neue Anfragen sehe ich nur in der App; ersetzt mailto: aus INN-17 ab „Zeitraum wählen und Anfrage senden“ — Entscheidung Markus, 12.12.
- 2026-12-12 — Chat live mit Supabase Realtime (Broadcast aus der Datenbank, privater Kanal pro Buchung); kein Chat-Dienst, keine Chat-Bibliothek — Entscheidung Markus, 12.12.
- 2026-12-12 — Anfrage mit Zeitraum in der Datenbank (Tabelle buchungen, Funktion für das Anlegen); mailto: und NEXT_PUBLIC_LEIHANFRAGE_EMPFAENGER entfallen — Entscheidung Markus, 12.12.
