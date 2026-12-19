import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AnfrageSenden from "@/components/AnfrageSenden";
import { GeraetKarte, GeraetZeile } from "@/components/GeraetZeitraum";
import { FehlerSeite } from "@/components/LadeFehler";
import Schrittleiste from "@/components/Schrittleiste";
import { anzahlTage, euro, gesamtpreis, heuteInWien, pruefeZeitraum, tageText, zeitraumLang } from "@/lib/anfrage";
import { anmeldenMitZiel, angemeldeteKennung, ladeVorname } from "@/lib/anmeldung";
import { anfrageAdresse, geraetAdresse, ladeGeraet, vorname, zeitraumAdresse } from "@/lib/geraete";

export async function generateMetadata({ params }: PageProps<"/geraete/[adresse]/anfrage">): Promise<Metadata> {
  const { adresse } = await params;
  const { geraet, fehler } = await ladeGeraet(adresse);
  return { title: geraet ? `Anfrage: ${geraet.name}` : fehler ? "Anfrage" : "Gerät nicht gefunden" };
}

// Übersicht „Überprüfe deine Anfrage“ (INN-44, Figma „V3 · 06“). Braucht eine Anmeldung.
export default async function AnfragePage({ params, searchParams }: PageProps<"/geraete/[adresse]/anfrage">) {
  const { adresse } = await params;
  const { von: vonRoh, bis: bisRoh } = await searchParams;
  const { geraet, fehler } = await ladeGeraet(adresse);
  if (fehler) return <FehlerSeite />;
  if (!geraet) notFound();

  // Ohne gültigen Zeitraum (fehlt, vergangen, zu lang, zu weit) zurück in den Kalender.
  if (pruefeZeitraum(vonRoh, bisRoh, heuteInWien()) !== null) redirect(zeitraumAdresse(geraet));
  const von = vonRoh as string;
  const bis = bisRoh as string;

  const ich = await angemeldeteKennung();
  if (!ich) redirect(anmeldenMitZiel(anfrageAdresse(geraet, von, bis)));
  if (ich === geraet.besitzerId) redirect(geraetAdresse(geraet));

  const verleiher = (await ladeVorname(geraet.besitzerId)) ?? vorname(geraet);
  const tage = anzahlTage(von, bis);
  const preis = gesamtpreis(geraet.preisProTag, tage);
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
      <Link
        href={zeitraumAdresse(geraet, von, bis)}
        className="mt-3 inline-flex min-h-11 items-center gap-2 text-text font-semibold text-gruen hover:underline lg:mt-5 lg:text-[19px]"
      >
        <span aria-hidden="true">‹</span> Zeitraum ändern
      </Link>
      <h1 className="mt-1 text-titel font-bold tracking-[-0.02em] text-dunkelgruen lg:text-[42px]">
        Überprüfe deine Anfrage
      </h1>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-3 lg:grid-cols-[750fr_400fr] lg:items-start lg:gap-[70px]">
        <GeraetZeile geraet={kurz} />

        <section
          aria-labelledby="deine-ausleihe"
          className="rounded-karte border border-rand bg-weiss p-5 shadow-karte lg:rounded-[24px] lg:p-[25px]"
        >
          <h2 id="deine-ausleihe" className="text-kartentitel font-bold text-schrift lg:text-[29px]">
            Deine Ausleihe
          </h2>
          <p className="mt-3 text-unterueberschrift font-semibold text-gruen">{zeitraumLang(von, bis)}</p>
          <p className="mt-1 text-gross text-grau">
            {tageText(tage)} · persönliche Übergabe in {geraet.ort}
          </p>

          <div className="mt-5 border-t border-linie pt-5 lg:mt-7 lg:pt-7">
            <h2 className="text-unterueberschrift font-semibold text-schrift">Abholung &amp; Rückgabe</h2>
            <p className="mt-2 text-gross text-grau">Die genauen Uhrzeiten schlägt dir {verleiher} im Chat vor.</p>
          </div>

          <p className="mt-5 flex items-baseline justify-between gap-4 border-t border-linie pt-5 lg:mt-7 lg:pt-7">
            <span className="text-gross text-schrift">Miete für {tageText(tage)}</span>
            <span className={`font-bold text-gruen ${preis === null ? "text-[22px]" : "text-[28px] lg:text-[30px]"}`}>
              {preis === null ? "Preis auf Anfrage" : euro(preis)}
            </span>
          </p>

          <AnfrageSenden adresse={geraet.adresse} von={von} bis={bis} />
        </section>

        <GeraetKarte geraet={kurz} zeitraum={{ von, bis }} />
      </div>
    </div>
  );
}
