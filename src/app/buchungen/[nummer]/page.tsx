import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Check, Clock, MessageCircle, XCircle } from "lucide-react";
import { GeraetKarte, GeraetZeile } from "@/components/GeraetZeitraum";
import Schrittleiste from "@/components/Schrittleiste";
import { absageText } from "@/components/termin/TerminKarte";
import { euro, zeitraumFliesstext } from "@/lib/anfrage";
import { anmeldenMitZiel, angemeldeteKennung } from "@/lib/anmeldung";
import { istAbgesagt, ladeBuchung, statusInWorten, vorname } from "@/lib/buchungen";
import { ladeGeraet } from "@/lib/geraete";
import { terminLang } from "@/lib/termin";

export const metadata: Metadata = { title: "Buchungsstatus" };

const zweiterKnopf =
  "flex min-h-[var(--hoehe-knopf)] w-full items-center justify-center rounded-pille border border-gruen bg-weiss px-8 text-text font-semibold text-gruen hover:bg-hell";

// Buchungsstatus für beide Personen (INN-44, Figma „V3 · 07“; bestätigt wie „V3 · 09“ aus INN-46).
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
  const andererVorname = vorname(ichLeihe ? buchung.verleiherName : buchung.leiherName);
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
  const bestaetigt = buchung.status === "bestaetigt" && buchung.abholung && buchung.rueckgabe;
  const abgesagt = istAbgesagt(buchung.status);

  let kopf: { icon: ReactNode; label: string; titel: string };
  if (bestaetigt) {
    kopf = {
      icon: <Check aria-hidden="true" className="size-6 text-gruen lg:size-[30px]" strokeWidth={2} />,
      label: "Buchung bestätigt",
      titel: ichLeihe ? "Alles bereit für deine Abholung!" : "Alles bereit für die Übergabe!",
    };
  } else if (abgesagt) {
    kopf = {
      icon: <XCircle aria-hidden="true" className="size-6 text-gruen lg:size-[30px]" strokeWidth={2} />,
      label: "Abgesagt",
      titel: ichLeihe ? "Leider nicht verfügbar" : "Anfrage abgesagt",
    };
  } else {
    kopf = {
      icon: <Clock aria-hidden="true" className="size-6 text-gruen lg:size-[30px]" strokeWidth={2} />,
      label: ichLeihe ? "Anfrage gesendet" : "Anfrage erhalten",
      titel: ichLeihe ? "Fast geschafft!" : "Neue Anfrage",
    };
  }

  return (
    <div className="rahmen pt-4 pb-10 lg:pt-[27px] lg:pb-[64px]">
      <Schrittleiste aktuell={bestaetigt ? 4 : 3} />

      <div className="mt-5 grid grid-cols-1 gap-4 lg:mt-[50px] lg:grid-cols-[750fr_400fr] lg:items-start lg:gap-[70px]">
        <section className="rounded-karte border border-rand bg-weiss p-5 shadow-karte lg:row-span-2 lg:rounded-[24px] lg:p-[25px] lg:pb-9">
          <div className="flex items-center gap-4 lg:gap-6">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-hell lg:size-[68px]">
              {kopf.icon}
            </span>
            <div>
              <p className="text-klein font-semibold tracking-[0.02em] text-gruen uppercase">{kopf.label}</p>
              <h1 className="mt-1 text-titel font-bold text-schrift">{kopf.titel}</h1>
            </div>
          </div>

          {bestaetigt ? (
            <>
              <p className="mt-6 border-b border-linie pb-5 text-gross text-grau lg:mt-10">
                Der Termin mit {andererVorname} ist bestätigt. Treffpunkt, Mietpreis und Zahlungsart sind vereinbart.
              </p>
              <dl className="mt-5">
                <dt className="text-gross text-grau">Abholung</dt>
                <dd className="mt-1 text-[20px] leading-tight font-semibold text-schrift lg:text-[28px]">
                  {terminLang(buchung.abholung!)}
                </dd>
                <dt className="mt-5 text-gross text-grau">Rückgabe</dt>
                <dd className="mt-1 text-[20px] leading-tight font-semibold text-schrift lg:text-[28px]">
                  {terminLang(buchung.rueckgabe!)}
                </dd>
                <dt className="sr-only">Treffpunkt</dt>
                <dd className="mt-5 text-gross break-words text-grau">Treffpunkt: {buchung.treffpunkt}</dd>
              </dl>
              <div className="mt-6 flex flex-col gap-3 lg:mt-8">
                <Link href={chat} className="knopf w-full gap-2">
                  <MessageCircle aria-hidden="true" className="size-5" />
                  Zum Chat
                </Link>
                <Link href="/geraete" className={zweiterKnopf}>
                  Weitere Gegenstände entdecken
                </Link>
              </div>
            </>
          ) : abgesagt ? (
            <>
              <p className="mt-6 text-gross text-schrift lg:mt-10">{absageText(buchung, ich)}</p>
              <div className="mt-6 flex flex-col gap-3 lg:mt-8">
                {ichLeihe ? (
                  <Link href={`/geraete/${buchung.geraetAdresse}/zeitraum`} className="knopf w-full">
                    Anderen Zeitraum wählen
                  </Link>
                ) : (
                  <Link href="/buchungen" className="knopf w-full">
                    Zu meinen Buchungen
                  </Link>
                )}
                <Link href={chat} className={zweiterKnopf}>
                  Zum Chat
                </Link>
              </div>
            </>
          ) : ichLeihe ? (
            <>
              <h2 className="mt-6 text-[20px] leading-tight font-bold text-schrift lg:mt-10 lg:text-[30px]">
                {buchung.status === "vorgeschlagen" ? "Bestätige den Termin im Chat." : "Warte auf die Bestätigung."}
              </h2>
              <p className="mt-3 text-gross text-grau lg:mt-5">
                {buchung.status === "vorgeschlagen"
                  ? `${verleiher} hat dir einen Termin für den ${zeitraum} vorgeschlagen.`
                  : `${verleiher} hat deine Anfrage für den ${zeitraum} erhalten.`}
              </p>
              <p className="mt-5 rounded-hinweis bg-hell p-4 text-text font-semibold text-schrift">
                {statusInWorten(buchung, ich)}
              </p>
              <div className="mt-6 flex flex-col gap-3 lg:mt-10">
                <Link href={chat} className="knopf w-full gap-2">
                  <MessageCircle aria-hidden="true" className="size-5" />
                  Chat mit {verleiher} öffnen
                </Link>
                <Link href="/buchungen" className={zweiterKnopf}>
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
                {statusInWorten(buchung, ich)}
              </p>
              <Link href={chat} className="knopf mt-6 w-full gap-2 lg:mt-8">
                <MessageCircle aria-hidden="true" className="size-5" />
                Zum Chat
              </Link>
            </>
          )}
        </section>

        <GeraetZeile geraet={kurz} />
        <GeraetKarte geraet={kurz} zeitraum={{ von: buchung.von, bis: buchung.bis }} hinweis={bestaetigt ? buchung.hinweis : null} />

        {bestaetigt && (
          <section
            aria-label="Status"
            className="rounded-karte border border-rand bg-hell p-5 shadow-karte lg:col-start-2 lg:rounded-[24px] lg:p-[19px]"
          >
            <p className="flex items-center gap-2.5 text-[20px] font-bold text-gruen lg:text-[25px]">
              <Check aria-hidden="true" className="size-6" strokeWidth={2} />
              Bestätigt
            </p>
            <p className="mt-2 text-gross text-grau">Abholung und Rückgabe vereinbart</p>
            <p className="mt-2 text-klein font-semibold text-gruen">Gesamtpreis: {preis}</p>
          </section>
        )}
      </div>
    </div>
  );
}
