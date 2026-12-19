import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { FehlerSeite } from "@/components/LadeFehler";
import Schrittleiste from "@/components/Schrittleiste";
import { angemeldeteKennung } from "@/lib/anmeldung";
import { ladeGeraet, preisTeile, vorname, zeitraumAdresse } from "@/lib/geraete";

// Die Seite entsteht bei jedem Aufruf aus der Datenbank (INN-43): Ein neues Gerät hat sofort eine Seite.
// Unbekannte Adressen zeigen not-found.tsx.
export async function generateMetadata({ params }: PageProps<"/geraete/[adresse]">): Promise<Metadata> {
  const { adresse } = await params;
  const { geraet, fehler } = await ladeGeraet(adresse);
  return { title: geraet ? geraet.name : fehler ? "Gerät" : "Gerät nicht gefunden" };
}

// Seite eines Geräts (INN-16, Figma „V3 · 04 Produktdetails“)
export default async function GeraetPage({ params }: PageProps<"/geraete/[adresse]">) {
  const { adresse } = await params;
  const { geraet, fehler } = await ladeGeraet(adresse);
  if (fehler) return <FehlerSeite />;
  if (!geraet) notFound();

  const preis = preisTeile(geraet);
  const zeitraum = zeitraumAdresse(geraet);
  const meinGeraet = (await angemeldeteKennung()) === geraet.besitzerId;

  return (
    <div className="rahmen pt-4 lg:pt-[27px]">
      <Schrittleiste aktuell={1} />
      <Link
        href="/geraete"
        className="mt-3 inline-flex min-h-11 lg:mt-5 items-center gap-2 text-text font-semibold text-gruen hover:underline lg:text-[19px]"
      >
        <span aria-hidden="true">‹</span> Alle Geräte
      </Link>
      <h1 className="mt-2 text-titel font-bold tracking-[-0.02em] break-words text-dunkelgruen lg:mt-4 lg:text-[46px] lg:leading-tight">
        {geraet.name}
      </h1>
      <p className="mt-1 text-gross text-grau lg:mt-2">
        {geraet.kategorie} · {geraet.ort}
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 pb-6 lg:mt-8 lg:grid-cols-[812fr_484fr] lg:items-start lg:gap-6 lg:pb-[60px]">
        {/* Linke Karte: Foto, verleihende Person, Beschreibung, Zubehör */}
        <section
          aria-label="Gerät"
          className="rounded-karte border border-rand bg-weiss p-[11px] shadow-karte lg:rounded-[24px] lg:p-[19px]"
        >
          <div className="relative aspect-[772/402] overflow-hidden rounded-bild">
            <Image
              src={geraet.foto}
              alt={geraet.name}
              fill
              preload
              sizes="(min-width: 1384px) 772px, (min-width: 1024px) 58vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="px-1.5 pt-4 lg:px-0 lg:pt-6">
            <p className="text-unterueberschrift font-semibold text-schrift">Von {geraet.verleiht}</p>
            <p className="mt-1 text-gross text-grau">{geraet.ort} · persönliche Abholung</p>
            {geraet.beispiel && <p className="mt-1 text-klein font-medium text-gruen">Beispielangebot</p>}
          </div>

          <div className="mx-1.5 mt-4 border-t border-rand pt-4 lg:mx-0 lg:mt-5 lg:pt-5">
            <h2 className="text-[18px] font-semibold text-dunkelgruen lg:text-[22px]">Beschreibung</h2>
            <p className="mt-1.5 text-text text-grau">{geraet.beschreibung}</p>

            <h2 className="mt-5 text-[18px] font-semibold text-dunkelgruen lg:text-[22px]">Zubehör</h2>
            <ul className="mt-1.5 list-disc pl-5 text-text text-schrift marker:text-gruen">
              {geraet.zubehoer.map((teil) => (
                <li key={teil}>{teil}</li>
              ))}
            </ul>
            <p className="mt-4 pb-2 text-text text-grau">
              Besprich Zubehör, Zustand und Rückgabe vor der Übergabe mit {vorname(geraet)}.
            </p>
          </div>
        </section>

        {/* Rechte Karte: Preis, Hinweise, Knopf */}
        <section
          aria-label="Ausleihen"
          className="rounded-karte border border-rand bg-weiss p-4 shadow-karte lg:rounded-[24px] lg:p-[25px]"
        >
          <p className="flex flex-wrap items-baseline gap-x-4 lg:gap-x-8">
            <span className={`font-bold text-gruen ${preis.einheit ? "text-[40px] lg:text-[50px]" : "text-[28px] lg:text-[34px]"}`}>
              {preis.betrag}
            </span>
            {preis.einheit && <span className="text-gross text-grau">{preis.einheit}</span>}
          </p>

          <div className="mt-4 border-t border-linie pt-5 lg:mt-6 lg:pt-7">
            <h2 className="text-[20px] font-semibold text-schrift lg:text-[24px]">Transparent ausleihen</h2>
            <p className="mt-2 text-gross text-grau">
              Wähle den Zeitraum. Den Mietpreis siehst du vor der Anfrage. Abholung, Kaution und Zahlungsart klärst du im Chat.
            </p>
          </div>

          <div className="mt-5 flex items-start gap-4 rounded-[14px] bg-hell p-4 lg:mt-7 lg:py-5">
            <MapPin aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-gruen lg:size-[30px]" strokeWidth={1.75} />
            <div>
              <p className="text-[18px] font-semibold text-gruen lg:text-[21px]">Abholung in {geraet.ort}</p>
              <p className="mt-0.5 text-klein text-grau lg:text-[17px]">Termin nach Vereinbarung</p>
            </div>
          </div>

          {meinGeraet ? (
            <p className="mt-5 flex min-h-knopf items-center justify-center rounded-pille bg-hell px-6 text-text font-semibold text-gruen lg:mt-8">
              Das ist dein Gerät.
            </p>
          ) : (
            <Link href={zeitraum} className="knopf mt-5 w-full lg:mt-8">
              Zeitraum auswählen
            </Link>
          )}
          <p className="mt-3 text-klein text-grau lg:mt-6 lg:text-[17px]">Noch keine verbindliche Buchung</p>

          <div className="mt-3 border-t border-rand pt-2 lg:mt-4 lg:pt-3">
            <Link
              href="/sicherheit"
              className="inline-flex min-h-11 items-center text-text font-semibold text-gruen hover:underline"
            >
              Hinweise zu Kosten &amp; Übergabe →
            </Link>
          </div>
        </section>
      </div>

      {/* Nur am Handy: Leiste klebt unten, damit „Zeitraum auswählen“ ohne Scrollen erreichbar ist */}
      <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-between gap-3 border-t border-linie bg-weiss px-4 py-3 sm:-mx-8 sm:px-8 lg:hidden">
        <p className="min-w-0 text-text text-schrift">
          <span className="font-bold text-gruen">{preis.betrag}</span>
          {preis.einheit && <span className="text-grau"> {preis.einheit}</span>}
        </p>
        {meinGeraet ? (
          <p className="shrink-0 text-text font-semibold text-gruen">Das ist dein Gerät.</p>
        ) : (
          <Link href={zeitraum} className="knopf shrink-0 px-6">
            Zeitraum auswählen
          </Link>
        )}
      </div>
    </div>
  );
}
