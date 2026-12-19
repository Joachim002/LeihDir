import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronDown, ChevronLeft } from "lucide-react";
import Chat from "@/components/chat/Chat";
import Schrittleiste from "@/components/Schrittleiste";
import { anzahlTage, euro, tageText, zeitraumKurz, zeitraumLang } from "@/lib/anfrage";
import { anmeldenMitZiel, angemeldeteKennung } from "@/lib/anmeldung";
import { istAbgesagt, ladeBuchung, vorname } from "@/lib/buchungen";
import { alsNachricht, ANZAHL_LADEN, type Nachricht } from "@/lib/chat/nachrichten";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Übergabe vereinbaren" };

// Chat zu einer Buchung (INN-45, Figma „V3 · 08a“). Nur die zwei Personen der Buchung sehen ihn;
// für alle anderen gibt es die Seite nicht (Row Level Security).
export default async function ChatPage({ params }: PageProps<"/buchungen/[nummer]/chat">) {
  const { nummer } = await params;
  const ich = await angemeldeteKennung();
  if (!ich) redirect(anmeldenMitZiel(`/buchungen/${nummer}/chat`));

  const buchung = await ladeBuchung(nummer);
  if (!buchung) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("nachrichten")
    .select("id, absender_id, text, erstellt_am")
    .eq("buchung_id", buchung.id)
    .order("erstellt_am", { ascending: false })
    .limit(ANZAHL_LADEN);
  if (error) console.error("Nachrichten konnten nicht geladen werden:", error);
  const anfang = (data ?? [])
    .map(alsNachricht)
    .filter((n): n is Nachricht => n !== null)
    .reverse();

  const ichLeihe = buchung.leiherId === ich;
  const andererName = ichLeihe ? buchung.verleiherName : buchung.leiherName;
  const andererVorname = vorname(andererName);
  const geraet = buchung.geraetName;
  const leerText = ichLeihe
    ? `Noch keine Nachrichten. Schreib ${andererVorname}, wann du „${geraet}“ abholen möchtest.`
    : `Noch keine Nachrichten. Schreib ${andererVorname}, wann „${geraet}“ abgeholt werden kann.`;
  const tage = anzahlTage(buchung.von, buchung.bis);
  const preis = buchung.gesamtpreis === null ? "Preis auf Anfrage" : euro(buchung.gesamtpreis);

  return (
    <div className="rahmen pt-4 pb-10 lg:pt-[27px] lg:pb-[64px]">
      <Schrittleiste aktuell={4} />

      <Link
        href={`/buchungen/${buchung.id}`}
        className="mt-3 inline-flex min-h-11 items-center gap-1 text-klein font-semibold text-gruen hover:underline lg:mt-5 lg:text-[18px]"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Buchungsstatus
      </Link>
      <h1 className="text-titel font-bold text-dunkelgruen">Übergabe vereinbaren</h1>

      {/* Handy: Zeitraum und Preis eingeklappt über den Nachrichten */}
      <details className="group mt-4 rounded-karte border border-rand bg-weiss shadow-karte lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
          <span className="text-klein">
            <span className="font-semibold tracking-[0.02em] text-gruen uppercase">Angefragter Zeitraum</span>
            <span className="block text-schrift">
              {zeitraumKurz(buchung.von, buchung.bis)} · {preis}
            </span>
          </span>
          <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-gruen transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-linie px-4 py-3 text-text text-schrift">
          <p>{zeitraumLang(buchung.von, buchung.bis)}</p>
          <p className="text-grau">{tageText(tage)}</p>
          <p className="mt-2 flex items-baseline justify-between gap-4 rounded-hinweis bg-hell px-3 py-2">
            <span>Mietpreis</span>
            <span className="font-bold text-gruen">{preis}</span>
          </p>
        </div>
      </details>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-[750fr_400fr] lg:items-start lg:gap-[37px]">
        <Chat
          buchungId={buchung.id}
          ich={ich}
          andere={{ anzeigename: andererName, vorname: andererVorname }}
          untertitel={`${geraet} · Anfrage`}
          leerText={leerText}
          abgesagt={istAbgesagt(buchung.status)}
          anfang={anfang}
        />

        {/* Desktop: Karte rechts */}
        <section
          aria-labelledby="zeitraum-titel"
          className="hidden rounded-[24px] border border-rand bg-weiss p-6 shadow-karte lg:block"
        >
          <h2 id="zeitraum-titel" className="text-klein font-semibold tracking-[0.02em] text-gruen uppercase">
            Angefragter Zeitraum
          </h2>
          <p className="mt-5 text-[25px] leading-tight font-bold text-schrift">{geraet}</p>
          <p className="mt-4 text-gross font-semibold text-schrift">{zeitraumLang(buchung.von, buchung.bis)}</p>
          <p className="mt-1 text-gross text-grau">{tageText(tage)}</p>
          <p className="mt-8 flex items-baseline justify-between gap-4 rounded-[14px] bg-hell px-4 py-6">
            <span className="text-gross text-schrift">Mietpreis</span>
            <span className="text-[28px] font-bold text-gruen">{preis}</span>
          </p>
        </section>
      </div>
    </div>
  );
}
