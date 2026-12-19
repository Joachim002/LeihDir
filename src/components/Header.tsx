"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MapPin, Menu, X } from "lucide-react";
import { hauptnavigation, istAktiv } from "@/lib/navigation";
import { useAnmeldung } from "@/components/konto/useAnmeldung";
import { KontoKnopfDesktop, KontoMenuePunkt } from "@/components/konto/KontoLinks";

export default function Header() {
  const pathname = usePathname();
  const [offen, setOffen] = useState(false);
  const anmeldung = useAnmeldung();
  const kontoAktiv = istAktiv(pathname, "/profil") || istAktiv(pathname, "/anmelden");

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
        <nav aria-label="Hauptnavigation" className="mr-auto hidden lg:ml-12 lg:block xl:ml-[126px]">
          <ul className="flex items-center gap-8 xl:gap-14">
            {hauptnavigation.map((link) => {
              const aktiv = istAktiv(pathname, link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={aktiv ? "page" : undefined}
                    className={`flex min-h-11 items-center text-text font-medium ${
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

        <p className="hidden items-center gap-3 text-text font-medium text-schrift lg:flex">
          <MapPin className="h-6 w-6 text-gruen" aria-hidden="true" />
          Wien
        </p>

        {/* Desktop: Anmelden oder Mein Profil (INN-42) */}
        <div className="hidden lg:ml-6 lg:block xl:ml-[105px]">
          <KontoKnopfDesktop anmeldung={anmeldung} />
        </div>

        {/* Handy: Menü-Knopf */}
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-hinweis text-schrift lg:hidden"
          aria-label={offen ? "Menü schließen" : "Menü öffnen"}
          aria-expanded={offen}
          aria-controls="handy-menue"
          onClick={() => setOffen((wert) => !wert)}
        >
          {offen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <Menu className="h-6 w-6" aria-hidden="true" />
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
            <li>
              <KontoMenuePunkt anmeldung={anmeldung} aktiv={kontoAktiv} onClick={() => setOffen(false)} />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
