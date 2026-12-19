import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AnfrageFormular from "@/components/AnfrageFormular";
import { FehlerSeite } from "@/components/LadeFehler";
import { geraetAdresse, ladeGeraet, preisTeile } from "@/lib/geraete";

// Anfrage für ein Gerät (INN-17). Die Seite entsteht bei jedem Aufruf aus der Datenbank (INN-43).
export async function generateMetadata({ params }: PageProps<"/geraete/[adresse]/anfrage">): Promise<Metadata> {
  const { adresse } = await params;
  const { geraet, fehler } = await ladeGeraet(adresse);
  return { title: geraet ? `Anfrage: ${geraet.name}` : fehler ? "Anfrage" : "Gerät nicht gefunden" };
}

export default async function AnfragePage({ params }: PageProps<"/geraete/[adresse]/anfrage">) {
  const { adresse } = await params;
  const { geraet, fehler } = await ladeGeraet(adresse);
  if (fehler) return <FehlerSeite />;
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
