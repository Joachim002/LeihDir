import type { Metadata } from "next";
import Link from "next/link";
import { schritte } from "@/lib/schritte";

export const metadata: Metadata = {
  title: "So funktioniert’s",
};

// So funktioniert’s (INN-19, Figma „V3 · So funktioniert’s“)
export default function SoFunktioniertsPage() {
  return (
    <div className="rahmen pt-8 pb-12 lg:pt-[52px] lg:pb-[66px]">
      <h1 className="text-titel font-bold tracking-[-0.03em] text-dunkelgruen lg:text-[48px] lg:leading-tight">
        Leihen statt kaufen.
      </h1>
      <p className="mt-2 text-gross text-grau lg:mt-3">Vier einfache Schritte – von der Suche bis zur Rückgabe.</p>

      <ol className="mt-6 grid grid-cols-1 gap-4 lg:mt-[44px] lg:grid-cols-2 lg:gap-6">
        {schritte.map((schritt) => (
          <li key={schritt.nr}>
            <article className="flex h-full gap-4 rounded-karte border border-rand bg-weiss p-5 shadow-karte lg:min-h-[208px] lg:gap-0 lg:p-[25px]">
              <span className="w-10 shrink-0 text-kartentitel font-bold text-gruen lg:w-[111px] lg:text-[38px] lg:leading-tight">
                {schritt.nr}
              </span>
              <div>
                <h2 className="text-unterueberschrift font-semibold text-schrift lg:pt-1 lg:text-[30px] lg:leading-tight">
                  {schritt.titel}
                </h2>
                <p className="mt-1 text-text text-grau lg:mt-4 lg:text-[19px]">{schritt.text}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>

      <Link href="/geraete" className="knopf mt-8 w-full lg:mt-[56px]">
        Jetzt Gegenstände finden
      </Link>
    </div>
  );
}
