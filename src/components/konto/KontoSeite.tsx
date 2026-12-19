import Image from "next/image";
import type { ReactNode } from "react";

// Rahmen für Anmeldung und Registrierung: links das Foto der Übergabe (nur Desktop), rechts die Karte.
export function KontoSeite({ children }: { children: ReactNode }) {
  return (
    <div className="rahmen pt-4 pb-10 lg:pt-[35px] lg:pb-[65px]">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[640fr_648fr]">
        <div className="relative hidden overflow-hidden rounded-[24px] lg:block">
          <Image
            src="/bilder/start/uebergabe.jpg"
            alt=""
            fill
            preload
            sizes="(min-width: 1024px) 640px, 0px"
            className="object-cover"
          />
        </div>
        <section className="rounded-karte border border-rand bg-weiss p-5 shadow-karte lg:rounded-[24px] lg:px-[31px] lg:pt-[34px] lg:pb-[38px]">
          {children}
        </section>
      </div>
    </div>
  );
}

export function KontoKopf({ marke, titel, text }: { marke: string; titel: string; text: string }) {
  return (
    <>
      <p className="text-klein font-bold tracking-wide text-gruen uppercase lg:text-[17px]">{marke}</p>
      <h1 className="mt-1 text-titel font-bold text-schrift lg:mt-3 lg:text-[40px]">{titel}</h1>
      <p className="mt-1 text-text text-grau lg:mt-3 lg:text-gross">{text}</p>
    </>
  );
}
