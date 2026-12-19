import type { Metadata } from "next";
import Link from "next/link";
import GeraeteKarte from "@/components/GeraeteKarte";
import LadeFehler from "@/components/LadeFehler";
import Suchleiste from "@/components/Suchleiste";
import { ladeGeraete, sucheGeraete, type Geraet } from "@/lib/geraete";

export const metadata: Metadata = {
  title: "Alle Geräte",
};

export default async function GeraetePage({ searchParams }: PageProps<"/geraete">) {
  const { suche } = await searchParams;
  const begriff = (Array.isArray(suche) ? suche[0] : suche ?? "").trim();
  const geraete = await ladeGeraete();
  const treffer = geraete ? sucheGeraete(geraete, begriff) : [];
  const nichtsGefunden = geraete !== null && begriff !== "" && treffer.length === 0;

  return (
    <div className="rahmen pt-6 pb-12 lg:pt-8 lg:pb-[50px]">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 text-text font-semibold text-gruen hover:underline lg:text-[19px]"
      >
        <span aria-hidden="true">‹</span> Startseite
      </Link>
      <h1 className="mt-2 text-titel font-bold tracking-[-0.02em] break-words text-dunkelgruen lg:mt-4 lg:text-[44px] lg:leading-tight">
        {begriff ? `Ergebnisse für „${begriff}“` : "Alle Geräte"}
      </h1>

      <Suchleiste key={begriff} begriff={begriff} className="mt-5 lg:mt-[38px]" />

      {geraete === null ? (
        <LadeFehler className="mt-6 lg:mt-8" />
      ) : nichtsGefunden ? (
        <>
          <p role="status" className="mt-6 rounded-hinweis bg-hell p-4 text-text text-schrift lg:mt-8 lg:p-6 lg:text-[20px]">
            Für „{begriff}“ hat gerade niemand im Haus etwas eingetragen.
          </p>
          <h2 className="mt-8 text-kartentitel font-semibold text-schrift lg:mt-10 lg:text-[24px]">Alle Geräte</h2>
          <Geraeteliste liste={geraete} ueberschrift="h3" />
        </>
      ) : (
        <Geraeteliste liste={treffer} ueberschrift="h2" vorrang />
      )}
    </div>
  );
}

function Geraeteliste({
  liste,
  ueberschrift,
  vorrang = false,
}: {
  liste: Geraet[];
  ueberschrift: "h2" | "h3";
  vorrang?: boolean;
}) {
  return (
    <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4 lg:gap-6">
      {liste.map((geraet, index) => (
        <li key={geraet.adresse}>
          <GeraeteKarte geraet={geraet} ueberschrift={ueberschrift} vorrang={vorrang && index === 0} />
        </li>
      ))}
    </ul>
  );
}
