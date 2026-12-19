import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FehlerSeite } from "@/components/LadeFehler";
import Schrittleiste from "@/components/Schrittleiste";
import ZeitraumKalender from "@/components/ZeitraumKalender";
import { heuteInWien, pruefeZeitraum } from "@/lib/anfrage";
import { angemeldeteKennung } from "@/lib/anmeldung";
import { geraetAdresse, ladeGeraet } from "@/lib/geraete";

export async function generateMetadata({ params }: PageProps<"/geraete/[adresse]/zeitraum">): Promise<Metadata> {
  const { adresse } = await params;
  const { geraet, fehler } = await ladeGeraet(adresse);
  return { title: geraet ? `Zeitraum: ${geraet.name}` : fehler ? "Zeitraum" : "Gerät nicht gefunden" };
}

// Kalender (INN-44, Figma „V3 · 05a–05c“). Geht ohne Anmeldung; die braucht erst die Übersicht.
export default async function ZeitraumPage({ params, searchParams }: PageProps<"/geraete/[adresse]/zeitraum">) {
  const { adresse } = await params;
  const { von, bis } = await searchParams;
  const { geraet, fehler } = await ladeGeraet(adresse);
  if (fehler) return <FehlerSeite />;
  if (!geraet) notFound();

  // Das eigene Gerät fragt man nicht an.
  if ((await angemeldeteKennung()) === geraet.besitzerId) redirect(geraetAdresse(geraet));

  const heute = heuteInWien();
  const start = pruefeZeitraum(von, bis, heute) === null ? { von: von as string, bis: bis as string } : null;

  return (
    <div className="rahmen pt-4 pb-0 lg:pt-[27px] lg:pb-[64px]">
      <Schrittleiste aktuell={2} />
      <Link
        href={geraetAdresse(geraet)}
        className="mt-3 inline-flex min-h-11 items-center gap-2 text-text font-semibold text-gruen hover:underline lg:mt-5 lg:text-[19px]"
      >
        <span aria-hidden="true">‹</span> Produktdetails
      </Link>
      <h1 className="mt-1 text-titel font-bold tracking-[-0.02em] break-words text-dunkelgruen lg:text-[40px]">
        Wann brauchst du {geraet.name}?
      </h1>
      <ZeitraumKalender
        heute={heute}
        start={start}
        geraet={{
          adresse: geraet.adresse,
          name: geraet.name,
          foto: geraet.foto,
          verleiht: geraet.verleiht,
          ort: geraet.ort,
          preisProTag: geraet.preisProTag,
        }}
      />
    </div>
  );
}
