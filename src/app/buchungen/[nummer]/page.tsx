import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Clock } from "lucide-react";
import { GeraetKarte, GeraetZeile } from "@/components/GeraetZeitraum";
import Schrittleiste from "@/components/Schrittleiste";
import { zeitraumFliesstext } from "@/lib/anfrage";
import { anmeldenMitZiel, angemeldeteKennung } from "@/lib/anmeldung";
import { ladeGeraet } from "@/lib/geraete";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Anfrage gesendet" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

type Buchung = {
  von: string;
  bis: string;
  leiher_id: string;
  verleiher_id: string;
  geraet: { adresse: string } | null;
  leiher: { anzeigename: string } | null;
  verleiher: { anzeigename: string } | null;
};

// Seite nach dem Absenden (INN-44, Figma „V3 · 07“). Lesen dürfen nur die zwei Personen der Buchung (Row Level Security);
// für alle anderen gibt es die Buchung nicht.
export default async function BuchungPage({ params }: PageProps<"/buchungen/[nummer]">) {
  const { nummer } = await params;
  const ich = await angemeldeteKennung();
  if (!ich) redirect(anmeldenMitZiel(`/buchungen/${nummer}`));
  if (!UUID.test(nummer)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("buchungen")
    .select(
      "von, bis, leiher_id, verleiher_id, geraet:geraete(adresse), leiher:profile!buchungen_leiher_id_fkey(anzeigename), verleiher:profile!buchungen_verleiher_id_fkey(anzeigename)",
    )
    .eq("id", nummer)
    .maybeSingle<Buchung>();
  if (error) console.error("Buchung konnte nicht geladen werden:", error);
  if (!data?.geraet) notFound();

  const { geraet } = await ladeGeraet(data.geraet.adresse);
  if (!geraet) notFound();

  const ichLeihe = data.leiher_id === ich;
  const verleiher = data.verleiher?.anzeigename.split(/\s+/)[0] ?? "Die verleihende Person";
  const leiher = data.leiher?.anzeigename ?? "Jemand";
  const zeitraum = zeitraumFliesstext(data.von, data.bis);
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

          <h2 className="mt-6 text-[20px] leading-tight font-bold text-schrift lg:mt-10 lg:text-[30px]">
            {ichLeihe ? "Warte auf die Bestätigung." : `${leiher} möchte ${geraet.name} ausleihen.`}
          </h2>
          <p className="mt-3 text-gross text-grau lg:mt-5">
            {ichLeihe
              ? `${verleiher} hat deine Anfrage für den ${zeitraum} erhalten.`
              : `Die Anfrage gilt für den ${zeitraum}.`}
          </p>

          <Link href="/geraete" className="knopf mt-6 w-full lg:mt-10">
            Alle Geräte ansehen
          </Link>
        </section>

        <GeraetZeile geraet={kurz} />
        <GeraetKarte geraet={kurz} zeitraum={{ von: data.von, bis: data.bis }} />
      </div>
    </div>
  );
}
