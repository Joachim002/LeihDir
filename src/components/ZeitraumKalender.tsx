"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GeraetKarte, GeraetZeile, type GeraetKurz, type Zeitraum } from "@/components/GeraetZeitraum";
import {
  HOECHSTENS_TAGE,
  alsDatum,
  anzahlTage,
  datumKurz,
  euro,
  gesamtpreis,
  letzterBuchbarerTag,
  tageText,
  zeitraumLang,
} from "@/lib/anfrage";

const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

type Props = {
  geraet: GeraetKurz & { adresse: string };
  heute: string; // „2026-12-19“, Wien
  start: Zeitraum | null; // aus der Adresse, wenn man von der Übersicht zurückkommt
};

// „2026-12“ → Tage des Monats als „2026-12-01“ … und Leerfelder davor (Woche beginnt am Montag).
function monatsTage(monat: string) {
  const [jahr, m] = monat.split("-").map(Number);
  const erster = new Date(Date.UTC(jahr, m - 1, 1));
  const anzahl = new Date(Date.UTC(jahr, m, 0)).getUTCDate();
  const leer = (erster.getUTCDay() + 6) % 7;
  const tage = Array.from({ length: anzahl }, (_, i) => `${monat}-${String(i + 1).padStart(2, "0")}`);
  return { leer, tage };
}

function monatVerschieben(monat: string, schritt: number) {
  const [jahr, m] = monat.split("-").map(Number);
  const datum = new Date(Date.UTC(jahr, m - 1 + schritt, 1));
  return datum.toISOString().slice(0, 7);
}

function monatTitel(monat: string) {
  return new Intl.DateTimeFormat("de-AT", { timeZone: "UTC", month: "long", year: "numeric" }).format(
    alsDatum(`${monat}-01`),
  );
}

function tagLabel(tag: string) {
  return new Intl.DateTimeFormat("de-AT", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(alsDatum(tag));
}

// Kalender „Wann brauchst du …?“ (INN-44, Figma „V3 · 05a–05c“).
export default function ZeitraumKalender({ geraet, heute, start }: Props) {
  const letzter = letzterBuchbarerTag(heute);
  const ersterMonat = heute.slice(0, 7);
  const letzterMonat = letzter.slice(0, 7);

  const [von, setVon] = useState<string | null>(start?.von ?? null);
  const [bis, setBis] = useState<string | null>(start?.bis ?? null);
  const [monat, setMonat] = useState(start?.von.slice(0, 7) ?? ersterMonat);
  const [zuLang, setZuLang] = useState(false);

  const zeitraum: Zeitraum | null = von && bis ? { von, bis } : null;
  const tage = zeitraum ? anzahlTage(zeitraum.von, zeitraum.bis) : 0;
  const preis = zeitraum ? gesamtpreis(geraet.preisProTag, tage) : null;

  function tippe(tag: string) {
    setZuLang(false);
    // Noch nichts gewählt oder Zeitraum schon fertig: neuer erster Tag.
    if (!von || bis) {
      setVon(tag);
      setBis(null);
      return;
    }
    // Früherer Tag als zweiter Tipp: wird der neue erste Tag.
    if (tag < von) {
      setVon(tag);
      return;
    }
    if (anzahlTage(von, tag) > HOECHSTENS_TAGE) {
      setZuLang(true);
      return;
    }
    setBis(tag);
  }

  function zuruecksetzen() {
    setVon(null);
    setBis(null);
    setZuLang(false);
  }

  const anleitung = !von ? "Wähle den ersten Tag." : !bis ? "Wähle den letzten Tag." : "Dein Zeitraum ist ausgewählt.";
  const { leer, tage: monatTage } = monatsTage(monat);
  const weiterAdresse = zeitraum ? `/geraete/${geraet.adresse}/anfrage?von=${zeitraum.von}&bis=${zeitraum.bis}` : null;
  const miete =
    geraet.preisProTag === null
      ? "Miete: Preis auf Anfrage"
      : `Miete: ${tageText(tage)} × ${geraet.preisProTag} € pro Tag`;

  const weiterKnopf = (klasse: string) =>
    weiterAdresse ? (
      <Link href={weiterAdresse} className={`knopf ${klasse}`}>
        Weiter zur Buchungsübersicht
      </Link>
    ) : (
      <button type="button" disabled className={`knopf cursor-not-allowed opacity-50 ${klasse}`}>
        Weiter zur Buchungsübersicht
      </button>
    );

  return (
    <>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-3 lg:grid-cols-[750fr_400fr] lg:items-start lg:gap-[70px]">
        <GeraetZeile geraet={geraet} />

        <section
          aria-labelledby="kalender-monat"
          className="rounded-karte border border-rand bg-weiss px-3 py-4 shadow-karte lg:rounded-[24px] lg:px-[25px] lg:py-6"
        >
          <div className="flex items-center justify-between gap-2 px-1 lg:px-0">
            <h2 id="kalender-monat" aria-live="polite" className="text-kartentitel font-bold text-schrift lg:text-[32px]">
              {monatTitel(monat)}
            </h2>
            <div className="flex gap-1">
              <button
                type="button"
                aria-label="Voriger Monat"
                disabled={monat <= ersterMonat}
                onClick={() => setMonat(monatVerschieben(monat, -1))}
                className="flex size-11 cursor-pointer items-center justify-center rounded-full text-gruen hover:bg-hell disabled:cursor-not-allowed disabled:text-grau disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronLeft aria-hidden="true" className="size-6" />
              </button>
              <button
                type="button"
                aria-label="Nächster Monat"
                disabled={monat >= letzterMonat}
                onClick={() => setMonat(monatVerschieben(monat, 1))}
                className="flex size-11 cursor-pointer items-center justify-center rounded-full text-gruen hover:bg-hell disabled:cursor-not-allowed disabled:text-grau disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronRight aria-hidden="true" className="size-6" />
              </button>
            </div>
          </div>
          <p className="mt-1 px-1 text-gross text-grau lg:mt-2 lg:px-0">{anleitung}</p>

          <div className="mt-4 lg:mt-6 lg:pr-[70px]">
            <div aria-hidden="true" className="grid grid-cols-7 gap-1 lg:gap-2">
              {WOCHENTAGE.map((name) => (
                <span key={name} className="py-1 text-center text-klein text-grau lg:text-[17px]">
                  {name}
                </span>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1 lg:mt-2 lg:gap-x-2 lg:gap-y-2">
              {Array.from({ length: leer }, (_, i) => (
                <span key={`leer-${i}`} />
              ))}
              {monatTage.map((tag) => {
                const gesperrt = tag < heute || tag > letzter;
                const gewaehlt = von !== null && (bis ? tag >= von && tag <= bis : tag === von);
                return (
                  <span key={tag}>
                    <button
                      type="button"
                      disabled={gesperrt}
                      aria-pressed={gewaehlt}
                      aria-label={tagLabel(tag)}
                      onClick={() => tippe(tag)}
                      className={`flex min-h-11 w-full items-center justify-center rounded-[10px] text-text font-semibold lg:min-h-[44px] lg:text-[19px] ${
                        gewaehlt
                          ? "bg-gruen text-weiss"
                          : gesperrt
                            ? "cursor-not-allowed text-grau opacity-40"
                            : "cursor-pointer text-schrift hover:bg-hell"
                      }`}
                    >
                      {Number(tag.slice(8))}
                    </button>
                  </span>
                );
              })}
            </div>
          </div>

          <div role="status" className="mt-4 border-t border-linie px-1 pt-4 lg:mt-6 lg:px-0 lg:pt-6">
            {zuLang ? (
              <p className="text-gross font-semibold text-fehler">Höchstens {HOECHSTENS_TAGE} Tage.</p>
            ) : zeitraum ? (
              <>
                <p className="text-unterueberschrift font-semibold text-gruen">
                  {zeitraumLang(zeitraum.von, zeitraum.bis)} · {tageText(tage)}
                </p>
                <p className="mt-1 text-text text-grau">{miete}</p>
              </>
            ) : (
              <p className="text-gross text-grau">
                {von ? `Start: ${datumKurz(von)} · bitte Enddatum auswählen.` : "Bitte Startdatum auswählen."}
              </p>
            )}
          </div>
          {von && (
            <button
              type="button"
              onClick={zuruecksetzen}
              className="mt-2 inline-flex min-h-11 cursor-pointer items-center px-1 text-text font-semibold text-gruen hover:underline lg:hidden"
            >
              Zeitraum ändern
            </button>
          )}
        </section>

        <div className="hidden lg:block">
          <GeraetKarte geraet={geraet} zeitraum={zeitraum} />
          {weiterKnopf("mt-6 w-full")}
          <button
            type="button"
            onClick={zuruecksetzen}
            className="mt-3 inline-flex min-h-11 cursor-pointer items-center text-gross font-semibold text-gruen hover:underline"
          >
            Zeitraum ändern
          </button>
        </div>
      </div>

      {/* Nur am Handy: Leiste klebt unten, damit „Weiter“ ohne Scrollen erreichbar ist */}
      <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center justify-between gap-3 border-t border-linie bg-weiss px-4 py-3 sm:-mx-8 sm:px-8 lg:hidden">
        <p className="min-w-0 text-text leading-tight">
          {zeitraum ? (
            <>
              <span className="block font-bold text-gruen">{preis === null ? "Preis auf Anfrage" : euro(preis)}</span>
              <span className="block text-klein text-grau">{tageText(tage)}</span>
            </>
          ) : (
            <span className="text-grau">{geraet.preisProTag === null ? "Preis auf Anfrage" : `${geraet.preisProTag} € pro Tag`}</span>
          )}
        </p>
        {weiterKnopf("shrink-0 px-4 text-[15px]")}
      </div>
    </>
  );
}
