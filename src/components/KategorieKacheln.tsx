import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { kategorien } from "@/lib/geraete";

// Die sechs Kategorie-Kacheln (Startseite und „Kategorien“): Handy zwei pro Reihe, Desktop sechs.
export default function KategorieKacheln({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-[19px] ${className}`}>
      {kategorien.map((kategorie) => (
        <li key={kategorie.adresse}>
          <Link
            href={`/kategorien/${kategorie.adresse}`}
            className="flex h-full flex-col rounded-karte border border-rand bg-weiss p-[9px] shadow-karte transition-shadow hover:shadow-suche lg:rounded-[24px]"
          >
            <span className="relative block aspect-[184/138] overflow-hidden rounded-bild">
              <Image
                src={kategorie.bild}
                alt=""
                fill
                sizes="(min-width: 1024px) 184px, (min-width: 640px) 33vw, 50vw"
                className="object-cover"
              />
            </span>
            <span className="flex min-h-11 items-center justify-between gap-2 px-1 pt-2 lg:pt-3">
              <span className="text-text font-semibold text-schrift lg:text-[20px]">{kategorie.name}</span>
              <ArrowRight className="h-5 w-5 text-gruen lg:h-6 lg:w-6" aria-hidden="true" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
