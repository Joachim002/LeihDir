import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Über uns",
};

// Über uns (INN-19, Figma „V3 · Über uns“)
export default function UeberUnsPage() {
  return (
    <div className="rahmen pt-6 pb-12 lg:pt-[30px] lg:pb-[68px]">
      <div className="relative h-[200px] w-full overflow-hidden rounded-karte lg:h-[330px]">
        <Image
          src="/bilder/ueber-uns/landschaft.png"
          alt="Blick über eine Stadt mit Kirchturm auf die Berge."
          fill
          priority
          sizes="(min-width: 1384px) 1320px, 100vw"
          className="object-cover"
        />
      </div>

      <article className="mt-5 rounded-karte border border-rand bg-weiss p-5 shadow-karte lg:mt-[35px] lg:px-8 lg:pt-[30px] lg:pb-[48px]">
        <p className="text-klein font-semibold text-gruen lg:text-[16px]">GEMEINSAM NACHHALTIGER</p>
        <h1 className="mt-2 text-titel font-bold tracking-[-0.02em] text-schrift lg:mt-4 lg:text-[44px] lg:leading-tight">
          Weniger besitzen. Mehr erleben.
        </h1>
        <p className="mt-3 text-text text-grau lg:mt-4 lg:text-[19px] lg:leading-snug">
          LeihDir verbindet Menschen, die Dinge brauchen, mit Menschen, die sie bereits besitzen. Teilen statt kaufen
          hilft, Ressourcen zu sparen und stärkt die Nachbarschaft.
        </p>
        <Link href="/kategorien" className="knopf mt-6 w-full lg:mt-[62px] lg:w-[360px]">
          LeihDir entdecken
        </Link>
      </article>
    </div>
  );
}
