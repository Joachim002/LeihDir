"use client";

import Link from "next/link";
import { useAnmeldung } from "./useAnmeldung";

// Fußzeile, Spalte „LeihDir“: „Anmelden“, angemeldet „Mein Profil“ (INN-42).
export default function KontoFussLink({ className }: { className: string }) {
  const anmeldung = useAnmeldung();
  const angemeldet = anmeldung.stand === "angemeldet";
  return (
    <Link href={angemeldet ? "/profil" : "/anmelden"} className={className}>
      {angemeldet ? "Mein Profil" : "Anmelden"}
    </Link>
  );
}
