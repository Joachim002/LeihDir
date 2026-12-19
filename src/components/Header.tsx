"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarCheck, MapPin, Menu, X } from "lucide-react";
import { hauptnavigation, istAktiv } from "@/lib/navigation";
import { useAnmeldung } from "@/components/konto/useAnmeldung";
import { KontoKnopfDesktop, KontoMenuePunkt } from "@/components/konto/KontoLinks";
import { zahlFuerMeineBuchungen } from "@/lib/chat/lesestand-aktionen";
import { usePersonenkanal, ZAHL_NEU } from "@/lib/chat/usePersonenkanal";
import { tonSpielen, tonVorbereiten } from "@/lib/chat/ton";

// Zahl an „Meine Buchungen“: ungelesene Nachrichten plus Buchungen, bei denen ich dran bin (INN-46/47).
// Bei null steht nichts.
function Zahl({ wert }: { wert: number }) {
  if (wert <= 0) return null;
  return (
    <span className="ml-1 inline-flex min-w-6 items-center justify-center rounded-pille bg-gruen px-1.5 text-klein leading-6 font-semibold text-weiss">
      {wert}
      <span className="sr-only"> neu für dich</span>
    </span>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [offen, setOffen] = useState(false);
  const anmeldung = useAnmeldung();
  const kontoAktiv = istAktiv(pathname, "/profil") || istAktiv(pathname, "/anmelden");
  const buchungenAktiv = istAktiv(pathname, "/buchungen");
  const angemeldet = anmeldung.stand === "angemeldet";
  const [offeneRoh, setOffene] = useState(0);
  const offene = angemeldet ? offeneRoh : 0;
  const [zaehlen, setZaehlen] = useState(0);
  const ich = angemeldet ? anmeldung.id : null;
  const imHintergrund = useRef(0);
  const titelVorher = useRef<string | null>(null);

  // Beim Laden jeder Seite und bei jeder Meldung auf dem Server zählen (unter Row Level Security).
  useEffect(() => {
    if (!angemeldet) return;
    let aktiv = true;
    zahlFuerMeineBuchungen()
      .then((zahl) => {
        if (aktiv) setOffene(zahl);
      })
      .catch(() => {});
    return () => {
      aktiv = false;
    };
  }, [angemeldet, pathname, zaehlen]);

  // Live (INN-47): Meldungen aus meinem eigenen Kanal. Neue Nachricht: Ton, und ist der Tab im
  // Hintergrund, „(1) LeihDir“ im Titel.
  usePersonenkanal(ich, (art) => {
    setZaehlen((n) => n + 1);
    if (art !== "neue_nachricht") return;
    tonSpielen();
    if (document.visibilityState === "hidden") {
      if (titelVorher.current === null) titelVorher.current = document.title;
      imHintergrund.current += 1;
      document.title = `(${imHintergrund.current}) LeihDir`;
    }
  });

  useEffect(() => {
    function neuZaehlen() {
      setZaehlen((n) => n + 1);
    }
    // Zurück im Tab: wieder der normale Titel.
    function sichtbar() {
      if (document.visibilityState !== "visible") return;
      imHintergrund.current = 0;
      if (titelVorher.current !== null) {
        document.title = titelVorher.current;
        titelVorher.current = null;
      }
    }
    // Browser spielen Ton erst nach dem ersten Tipp auf der Seite.
    window.addEventListener("pointerdown", tonVorbereiten);
    window.addEventListener("keydown", tonVorbereiten);
    window.addEventListener(ZAHL_NEU, neuZaehlen);
    document.addEventListener("visibilitychange", sichtbar);
    return () => {
      window.removeEventListener("pointerdown", tonVorbereiten);
      window.removeEventListener("keydown", tonVorbereiten);
      window.removeEventListener(ZAHL_NEU, neuZaehlen);
      document.removeEventListener("visibilitychange", sichtbar);
    };
  }, []);

  // Esc schließt das Menü
  useEffect(() => {
    if (!offen) return;
    function beiTaste(event: KeyboardEvent) {
      if (event.key === "Escape") setOffen(false);
    }
    window.addEventListener("keydown", beiTaste);
    return () => window.removeEventListener("keydown", beiTaste);
  }, [offen]);

  return (
    <header className="relative z-20 border-b border-linie bg-weiss">
      <div className="rahmen flex h-16 items-center justify-between gap-4 lg:h-[100px]">
        <Link
          href="/"
          className="flex min-h-11 shrink-0 items-center"
          onClick={() => setOffen(false)}
        >
          <Image
            src="/leihdir-logo.svg"
            alt="LeihDir – zur Startseite"
            width={196}
            height={56}
            priority
            className="h-10 w-auto lg:h-14"
          />
        </Link>

        {/* Desktop: Links nebeneinander */}
        {/* Angemeldet ist rechts mehr Platz nötig („Meine Buchungen“), darum dann engere Abstände. */}
        <nav
          aria-label="Hauptnavigation"
          className={`mr-auto hidden lg:block ${angemeldet ? "lg:ml-6 xl:ml-16" : "lg:ml-6 xl:ml-[126px]"}`}
        >
          <ul className={`flex items-center ${angemeldet ? "gap-5 xl:gap-10" : "gap-5 xl:gap-14"}`}>
            {hauptnavigation.map((link) => {
              const aktiv = istAktiv(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={aktiv ? "page" : undefined}
                    className={`flex min-h-11 items-center text-text font-medium whitespace-nowrap ${
                      aktiv ? "text-gruen" : "text-schrift hover:text-gruen"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <p
          className={`hidden items-center gap-3 text-text font-medium text-schrift ${
            angemeldet ? "min-[1440px]:flex" : "xl:flex"
          }`}
        >
          <MapPin className="h-6 w-6 text-gruen" aria-hidden="true" />
          Wien
        </p>

        {/* Desktop: Anmelden oder Mein Profil (INN-42), angemeldet davor „Meine Buchungen“ (INN-45) */}
        <div className="hidden lg:ml-3 lg:flex lg:items-center lg:gap-2 xl:ml-8 xl:gap-6">
          {angemeldet && (
            <Link
              href="/buchungen"
              aria-current={buchungenAktiv ? "page" : undefined}
              className={`flex min-h-11 min-w-11 items-center justify-center text-text font-medium whitespace-nowrap ${
                buchungenAktiv ? "text-gruen" : "text-schrift hover:text-gruen"
              }`}
            >
              <CalendarCheck aria-hidden="true" className="size-6 xl:hidden" />
              <span className="sr-only whitespace-nowrap xl:not-sr-only">Meine Buchungen</span>
              <Zahl wert={offene} />
            </Link>
          )}
          <KontoKnopfDesktop anmeldung={anmeldung} />
        </div>

        {/* Handy: Menü-Knopf */}
        <button
          type="button"
          className="relative flex h-11 w-11 items-center justify-center rounded-hinweis text-schrift lg:hidden"
          aria-label={offen ? "Menü schließen" : offene > 0 ? `Menü öffnen, ${offene} offen` : "Menü öffnen"}
          aria-expanded={offen}
          aria-controls="handy-menue"
          onClick={() => setOffen((wert) => !wert)}
        >
          {offen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
          )}
          {!offen && offene > 0 && (
            <span aria-hidden="true" className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-gruen" />
          )}
        </button>
      </div>

      {/* Handy: aufgeklapptes Menü */}
      {offen && (
        <nav
          id="handy-menue"
          aria-label="Hauptnavigation"
          className="absolute inset-x-0 top-full border-b border-linie bg-weiss shadow-karte lg:hidden"
        >
          <ul className="rahmen">
            {hauptnavigation.map((link) => {
              const aktiv = istAktiv(pathname, link.href);
              return (
                <li key={link.href} className="border-b border-linie last:border-b-0">
                  <Link
                    href={link.href}
                    aria-current={aktiv ? "page" : undefined}
                    onClick={() => setOffen(false)}
                    className={`flex h-12 items-center text-base font-medium ${
                      aktiv ? "text-gruen" : "text-schrift"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            {angemeldet && (
              <li className="border-b border-linie">
                <Link
                  href="/buchungen"
                  aria-current={buchungenAktiv ? "page" : undefined}
                  onClick={() => setOffen(false)}
                  className={`flex h-12 items-center text-base font-medium ${
                    buchungenAktiv ? "text-gruen" : "text-schrift"
                  }`}
                >
                  Meine Buchungen
                  <Zahl wert={offene} />
                </Link>
              </li>
            )}
            <li>
              <KontoMenuePunkt anmeldung={anmeldung} aktiv={kontoAktiv} onClick={() => setOffen(false)} />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
