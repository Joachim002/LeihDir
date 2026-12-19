import type { Metadata } from "next";
import { KontoKopf, KontoSeite } from "@/components/konto/KontoSeite";
import { sicheresZiel } from "@/lib/konto";
import AnmeldeFormular from "./AnmeldeFormular";

export const metadata: Metadata = { title: "Anmelden" };

// Anmeldung (INN-42, Figma „V3 · Anmeldung“).
export default async function AnmeldenSeite({ searchParams }: PageProps<"/anmelden">) {
  const { weiter } = await searchParams;
  return (
    <KontoSeite>
      <KontoKopf
        marke="Dein LeihDir-Konto"
        titel="Willkommen zurück."
        text="Melde dich mit deinem LeihDir-Konto an."
      />
      <AnmeldeFormular weiter={sicheresZiel(weiter)} />
    </KontoSeite>
  );
}
