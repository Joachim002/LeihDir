import type { Metadata } from "next";
import { KontoKopf, KontoSeite } from "@/components/konto/KontoSeite";
import RegistrierFormular from "./RegistrierFormular";

export const metadata: Metadata = { title: "Registrieren" };

// Registrierung (INN-42, Figma „V3 · Registrierung“, dazu neu das Feld Stiege).
export default function RegistrierenSeite() {
  return (
    <KontoSeite>
      <KontoKopf
        marke="Teil der Community werden"
        titel="Dein LeihDir-Konto"
        text="Einfach, lokal und nachhaltig leihen."
      />
      <RegistrierFormular />
    </KontoSeite>
  );
}
