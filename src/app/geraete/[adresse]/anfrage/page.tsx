import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findeGeraet, geraetAdresse, geraete } from "@/lib/geraete";

// Platzhalter, bis INN-17 („Anfrage senden“) hier das Formular baut.
export function generateStaticParams() {
  return geraete.map((geraet) => ({ adresse: geraet.adresse }));
}

export const metadata: Metadata = {
  title: "Anfrage senden",
};

export default async function AnfragePage({ params }: PageProps<"/geraete/[adresse]/anfrage">) {
  const { adresse } = await params;
  const geraet = findeGeraet(adresse);
  if (!geraet) notFound();

  return (
    <div className="rahmen py-10 lg:py-16">
      <h1 className="text-titel font-bold text-dunkelgruen">Kommt gleich.</h1>
      <Link
        href={geraetAdresse(geraet)}
        className="mt-6 inline-flex min-h-11 items-center gap-2 text-text font-semibold text-gruen hover:underline"
      >
        <span aria-hidden="true">‹</span> Zurück zu {geraet.name}
      </Link>
    </div>
  );
}
