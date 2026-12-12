import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AnfrageFormular from "@/components/AnfrageFormular";
import { findeGeraet, geraetAdresse, geraete, preisTeile } from "@/lib/geraete";

// Anfrage für ein Gerät (INN-17). Alle zehn Geräte werden beim Build fertig gebaut.
export function generateStaticParams() {
  return geraete.map((geraet) => ({ adresse: geraet.adresse }));
}

export async function generateMetadata({ params }: PageProps<"/geraete/[adresse]/anfrage">): Promise<Metadata> {
  const { adresse } = await params;
  const geraet = findeGeraet(adresse);
  return { title: geraet ? `Anfrage: ${geraet.name}` : "Gerät nicht gefunden" };
}

export default async function AnfragePage({ params }: PageProps<"/geraete/[adresse]/anfrage">) {
  const { adresse } = await params;
  const geraet = findeGeraet(adresse);
  if (!geraet) notFound();

  const preis = preisTeile(geraet);

  return (
    <AnfrageFormular
      geraet={{
        name: geraet.name,
        verleiht: geraet.verleiht,
        ort: geraet.ort,
        foto: geraet.foto,
        preisBetrag: preis.betrag,
        preisEinheit: preis.einheit,
        seite: geraetAdresse(geraet),
      }}
    />
  );
}
