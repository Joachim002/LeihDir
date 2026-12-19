"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { initialenAus } from "@/lib/konto";
import type { Anmeldung } from "./useAnmeldung";

// Kopfzeile, Desktop: „Anmelden“ oder Kreis mit Initialen, Name und „Mein Profil“ (Figma „Konto · Mein Profil“).
export function KontoKnopfDesktop({ anmeldung }: { anmeldung: Anmeldung }) {
  if (anmeldung.stand === "laedt") {
    return <span aria-hidden="true" className="hidden h-[60px] w-[198px] lg:block" />;
  }
  if (anmeldung.stand === "gast") {
    return (
      <Link
        href="/anmelden"
        className="hidden h-[60px] w-[198px] items-center justify-center rounded-pille border border-gruen bg-weiss text-gross font-semibold text-gruen hover:bg-hell lg:flex"
      >
        Anmelden
      </Link>
    );
  }
  return (
    <Link
      href="/profil"
      className="hidden h-[60px] min-w-[198px] items-center gap-3 rounded-pille border border-rand bg-weiss py-[7px] pr-4 pl-[7px] hover:border-gruen lg:flex"
    >
      <Initialen anzeigename={anmeldung.anzeigename} />
      <span className="mr-auto flex flex-col leading-tight">
        <span className="text-[17px] font-semibold text-dunkelgruen">{anmeldung.anzeigename}</span>
        <span className="text-[13px] text-grau">Mein Profil</span>
      </span>
      <ChevronRight aria-hidden="true" className="size-[18px] text-gruen" />
    </Link>
  );
}

// Handy-Menü: letzter Punkt.
export function KontoMenuePunkt({
  anmeldung,
  aktiv,
  onClick,
}: {
  anmeldung: Anmeldung;
  aktiv: boolean;
  onClick: () => void;
}) {
  if (anmeldung.stand === "laedt") return null;
  if (anmeldung.stand === "gast") {
    return (
      <Link
        href="/anmelden"
        onClick={onClick}
        aria-current={aktiv ? "page" : undefined}
        className="flex h-12 items-center text-base font-semibold text-gruen"
      >
        Anmelden
      </Link>
    );
  }
  return (
    <Link
      href="/profil"
      onClick={onClick}
      aria-current={aktiv ? "page" : undefined}
      className="flex min-h-14 items-center gap-3 py-1.5 text-base"
    >
      <Initialen anzeigename={anmeldung.anzeigename} />
      <span className="font-semibold text-dunkelgruen">
        {anmeldung.anzeigename} <span className="font-normal text-grau">· Mein Profil</span>
      </span>
    </Link>
  );
}

function Initialen({ anzeigename }: { anzeigename: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-hell text-base font-semibold text-gruen"
    >
      {initialenAus(anzeigename)}
    </span>
  );
}
