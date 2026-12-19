import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import KategorieKacheln from "@/components/KategorieKacheln";
import Suchleiste from "@/components/Suchleiste";

export const metadata: Metadata = {
  title: "Kategorien",
};

// Übersicht der Kategorien (INN-18, Figma „V3 · 02 Kategorien“)
// Das Foto im Abschnitt „Alles fürs Heimwerken“ ist ein festes Bild, keine Gerätekarte.
const heimwerkenFoto = "/bilder/geraete/akkuschrauber.png";

export default function KategorienPage() {
  return (
    <div className="rahmen pt-6 pb-12 lg:pt-8 lg:pb-[60px]">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 text-text font-semibold text-gruen hover:underline lg:text-[19px]"
      >
        <span aria-hidden="true">‹</span> Startseite
      </Link>
      <h1 className="mt-2 text-titel font-bold tracking-[-0.02em] text-dunkelgruen lg:mt-4 lg:text-[46px] lg:leading-tight">
        Was möchtest du ausleihen?
      </h1>
      <p className="mt-1 text-gross text-grau lg:mt-2">Entdecke Gegenstände in deiner Nähe.</p>

      <Suchleiste className="mt-5 lg:mt-[38px]" />

      <section aria-label="Kategorien">
        <KategorieKacheln className="mt-6 lg:mt-[50px]" />
      </section>

      <section
        aria-labelledby="titel-heimwerken"
        className="mt-8 flex flex-col gap-5 rounded-karte bg-hell p-4 lg:mt-[54px] lg:min-h-[300px] lg:flex-row lg:items-center lg:gap-9 lg:p-6"
      >
        <div className="relative aspect-[430/252] w-full overflow-hidden rounded-bild lg:w-[430px] lg:shrink-0">
          <Image
            src={heimwerkenFoto}
            alt=""
            fill
            sizes="(min-width: 1024px) 430px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="px-1 pb-2 lg:px-0 lg:pb-0">
          <p className="text-klein font-bold text-gruen lg:text-[17px]">DEIN NÄCHSTES PROJEKT</p>
          <h2
            id="titel-heimwerken"
            className="mt-2 text-kartentitel font-bold text-schrift lg:mt-5 lg:text-[36px] lg:leading-tight"
          >
            Alles fürs Heimwerken.
          </h2>
          <p className="mt-2 text-gross text-grau lg:mt-3">Von der Bohrmaschine bis zur Stichsäge.</p>
          <Link href="/kategorien/werkzeug" className="knopf mt-5 w-full sm:w-auto lg:mt-12 lg:w-[360px] lg:text-[20px]">
            Werkzeuge ansehen
          </Link>
        </div>
      </section>
    </div>
  );
}
