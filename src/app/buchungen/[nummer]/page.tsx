import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Clock, MessageCircle } from "lucide-react";
import { GeraetKarte, GeraetZeile } from "@/components/GeraetZeitraum";
import Schrittleiste from "@/components/Schrittleiste";
import { euro, zeitraumFliesstext } from "@/lib/anfrage";
import { anmeldenMitZiel, angemeldeteKennung } from "@/lib/anmeldung";
import { ladeBuchung, vorname } from "@/lib/buchungen";
import { ladeGeraet } from "@/lib/geraete";

export const metadata: Metadata = { title: "Buchungsstatus" };

// Buchungsstatus für beide Personen (INN-44, Figma „V3 · 07“; Knöpfe zum Chat aus INN-45).
// Lesen dürfen nur die zwei Personen der Buchung (Row Level Security); für alle anderen gibt es sie nicht.
export default async function BuchungPage({ params }: PageProps<"/buchungen/[nummer]">) {
  const { nummer } = await params;
  const ich = await angemeldeteKennung();
  if (!ich) redirect(anmeldenMitZiel(`/buchungen/${nummer}`));

  const buchung = await ladeBuchung(nummer);
  if (!buchung) notFound();

  const { geraet } = await ladeGeraet(buchung.geraetAdresse);
  if (!geraet) notFound();

  const ichLeihe = buchung.leiherId === ich;
  const verleiher = vorname(buchung.verleiherName);
  const leiher = buchung.leiherName;
  const zeitraum = zeitraumFliesstext(buchung.von, buchung.bis);
  const preis = buchung.gesamtpreis === null ? "Preis auf Anfrage" : euro(buchung.gesamtpreis);
  const chat = `/buchungen/${buchung.id}/chat`;
  const kurz = {
    name: geraet.name,
    foto: geraet.foto,
    verleiht: geraet.verleiht,
    ort: geraet.ort,
    preisProTag: geraet.preisProTag,
  };

  return (
    <div className="rahmen pt-4 pb-10 lg:pt-[27px] lg:pb-[64px]">
      <Schrittleiste aktuell={3} />

      <div className="mt-5 grid grid-cols-1 gap-4 lg:mt-[50px] lg:grid-cols-[750fr_400fr] lg:items-start lg:gap-[70px]">
        <section className="rounded-karte border border-rand bg-weiss p-5 shadow-karte lg:rounded-[24px] lg:p-[25px] lg:pb-9">
          <div className="flex items-center gap-4 lg:gap-6">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-hell lg:size-[68px]">
              <Clock aria-hidden="true" className="size-6 text-gruen lg:size-[30px]" strokeWidth={2} />
            </span>
            <div>
              <p className="text-klein font-semibold tracking-[0.02em] text-gruen uppercase">
                {ichLeihe ? "Anfrage gesendet" : "Anfrage erhalten"}
              </p>
              <h1 className="mt-1 text-titel font-bold text-schrift">{ichLeihe ? "Fast geschafft!" : "Neue Anfrage"}</h1>
            </div>
          </div>

          {ichLeihe ? (
            <>
              <h2 className="mt-6 text-[20px] leading-tight font-bold text-schrift lg:mt-10 lg:text-[30px]">
                Warte auf die Bestätigung.
              </h2>
              <p className="mt-3 text-gross text-grau lg:mt-5">
                {verleiher} hat deine Anfrage für den {zeitraum} erhalten.
              </p>
              <div className="mt-6 flex flex-col gap-3 lg:mt-10">
                <Link href={chat} className="knopf w-full gap-2">
                  <MessageCircle aria-hidden="true" className="size-5" />
                  Chat mit {verleiher} öffnen
                </Link>
                <Link
                  href="/buchungen"
                  className="flex min-h-[var(--hoehe-knopf)] w-full items-center justify-center rounded-pille border border-gruen bg-weiss px-8 text-text font-semibold text-gruen hover:bg-hell"
                >
                  Zur Buchungsübersicht
                </Link>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-6 text-[20px] leading-tight font-bold text-schrift lg:mt-10 lg:text-[30px]">
                {leiher} möchte {geraet.name} ausleihen.
              </h2>
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-gross lg:mt-6">
                <dt className="text-grau">Gerät</dt>
                <dd className="text-schrift">{geraet.name}</dd>
                <dt className="text-grau">Zeitraum</dt>
                <dd className="text-schrift">{zeitraum}</dd>
                <dt className="text-grau">Mietpreis</dt>
                <dd className="font-semibold text-gruen">{preis}</dd>
              </dl>
              <p className="mt-5 rounded-hinweis bg-hell p-4 text-text font-semibold text-schrift">
                Wartet auf deinen Vorschlag
              </p>
              <Link href={chat} className="knopf mt-6 w-full gap-2 lg:mt-8">
                <MessageCircle aria-hidden="true" className="size-5" />
                Zum Chat
              </Link>
            </>
          )}
        </section>

        <GeraetZeile geraet={kurz} />
        <GeraetKarte geraet={kurz} zeitraum={{ von: buchung.von, bis: buchung.bis }} />
      </div>
    </div>
  );
}
