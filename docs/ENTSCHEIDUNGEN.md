# Entscheidungen

> Hier hält Claude fest, was im Projekt festgelegt wurde, damit es in späteren Sessions noch gilt.
> Format: Datum — Entscheidung — Grund

- 2026-10-08 — Stack: Next.js + Tailwind + Supabase + Vercel — Kursvorgabe
- 2026-10-08 — Sprache der Oberfläche: Deutsch — Zielgruppe NDU-Studierende
- 2026-12-12 — Leihanfrage per `mailto:`-Link (INN-17): „Mail-App öffnen“ öffnet eine fertige Mail an die verleihende Person; kein Mail-Dienst, kein Schlüssel, keine Datenbank. Empfänger in `NEXT_PUBLIC_LEIHANFRAGE_EMPFAENGER` (`.env.local` und Vercel, Production und Preview), in der App sichtbar — entschieden von Markus, für Slice 1 reicht das
- 2026-12-19 — Supabase-Projekt `LeihDir` (Projekt-ID `hmrqsndecreervxqmpnv`, Region Frankfurt `eu-central-1`, Organisation „Joachim002's Org“, Plan Free); `.mcp.json` zeigt mit `project_ref` darauf — Setup-Block INN-42, Schritt 1 und 2
