import type { Metadata } from "next";
import Link from "next/link";
import { Banknote, Check, MapPin, MessageCircle, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Sicherheit & Hilfe",
};

const hinweise = [
  {
    nr: "01",
    icon: Banknote,
    titel: "Kosten & Kaution",
    text: "Prüfe den Mietpreis pro Tag. Vereinbare Dauer, Kaution und Zahlungsart vor der Übergabe schriftlich, am besten per Mail.",
  },
  {
    nr: "02",
    icon: MapPin,
    titel: "Abholung & Rückgabe",
    text: "Vereinbare einen konkreten Treffpunkt und beide Uhrzeiten. Prüfe den Zustand des Gegenstands gemeinsam.",
  },
  {
    nr: "03",
    icon: MessageCircle,
    titel: "Kontakt & Privatsphäre",
    text: "Bleib für Absprachen bei der Mail. Teile nur Informationen, die für die Übergabe erforderlich sind.",
  },
  {
    nr: "04",
    icon: Check,
    titel: "Bestätigung & Rückfragen",
    text: "Lies alle Details vor der Bestätigung. Kläre offene Fragen und Änderungen mit der verleihenden Person.",
  },
];

const textlink = "inline-flex min-h-11 items-center font-semibold text-gruen hover:underline";

// Sicherheit & Hilfe (INN-19, Figma „V3 · Sicherheit & Hilfe“)
export default function SicherheitPage() {
  return (
    <div className="rahmen pt-6 pb-10 lg:pt-9 lg:pb-[34px]">
      <section className="flex flex-col gap-4 rounded-karte bg-dunkelgruen p-5 text-weiss lg:min-h-[245px] lg:flex-row lg:gap-[26px] lg:px-10 lg:pt-[36px] lg:pb-8">
        <ShieldCheck className="h-9 w-9 shrink-0 lg:h-10 lg:w-10" strokeWidth={1.75} aria-hidden="true" />
        <div>
          <p className="text-klein font-medium tracking-[0.02em] lg:pt-1 lg:text-[15px]">VERTRAUEN BEIM LEIHEN</p>
          <h1 className="mt-2 text-titel font-bold tracking-[-0.02em] lg:mt-3 lg:text-[48px] lg:leading-tight">
            Gut informiert. Gut vereinbart.
          </h1>
          <p className="mt-3 text-gross lg:mt-[22px] lg:leading-snug">
            Transparente Kosten, klare Absprachen und ein persönlicher Kontakt sind die Grundlage einer guten Ausleihe.
          </p>
        </div>
      </section>

      <ul className="mt-5 grid grid-cols-1 gap-4 lg:mt-8 lg:grid-cols-2 lg:gap-x-6 lg:gap-y-[26px]">
        {hinweise.map(({ nr, icon: Icon, titel, text }) => (
          <li key={nr}>
            <article className="h-full rounded-karte border border-rand bg-weiss p-5 shadow-karte lg:min-h-[218px] lg:px-6 lg:pt-6 lg:pb-7">
              <div className="flex items-start justify-between">
                <span className="flex h-[50px] w-[50px] items-center justify-center rounded-pille bg-hell lg:h-[54px] lg:w-[54px]">
                  <Icon className="h-6 w-6 text-gruen" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="pt-1 pr-1 text-klein font-semibold text-gruen lg:pr-14 lg:text-[16px]">{nr}</span>
              </div>
              <h2 className="mt-4 text-unterueberschrift font-semibold text-dunkelgruen lg:mt-[22px] lg:text-[25px]">
                {titel}
              </h2>
              <p className="mt-2 text-text text-grau lg:mt-[14px] lg:text-[18px] lg:leading-snug">{text}</p>
            </article>
          </li>
        ))}
      </ul>

      <section
        aria-labelledby="titel-transparenz"
        className="mt-6 rounded-karte bg-beige p-5 lg:mt-10 lg:px-[26px] lg:pt-6 lg:pb-5"
      >
        <h2 id="titel-transparenz" className="text-unterueberschrift font-semibold text-schrift lg:text-[23px]">
          Transparenz
        </h2>
        <p className="mt-2 text-text text-grau lg:mt-3 lg:text-[19px] lg:leading-snug">
          LeihDir ist ein Studienprojekt mit Beispielangeboten. Identitätsprüfung, Versicherung, Zahlungen in der App
          und Live-Support gibt es nicht.
        </p>
        <Link href="/so-funktionierts" className={`${textlink} mt-2 text-klein lg:mt-3`}>
          Zum Ausleihablauf →
        </Link>
      </section>

      <Link href="/kategorien" className="knopf mt-6 w-full lg:mt-8">
        Gegenstände entdecken
      </Link>
      <Link href="/" className={`${textlink} mt-3 text-text lg:mt-4`}>
        Zur Startseite →
      </Link>
    </div>
  );
}
