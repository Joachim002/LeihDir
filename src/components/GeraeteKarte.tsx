import Image from "next/image";
import Link from "next/link";
import { geraetAdresse, preisText, type Geraet } from "@/lib/geraete";

type Props = {
  geraet: Geraet;
  ueberschrift?: "h2" | "h3";
  vorrang?: boolean; // erstes sichtbares Bild der Seite: sofort laden
};

// Gerätekarte (gilt in der ganzen App): Foto, Name, „Verleiht · Ort“, Preis, „Ansehen →“.
// Die ganze Karte ist antippbar: Der Link im Namen deckt die Karte ab.
export default function GeraeteKarte({ geraet, ueberschrift: Titel = "h3", vorrang = false }: Props) {
  return (
    <article className="relative flex h-full flex-col rounded-karte border border-rand bg-weiss p-[11px] shadow-karte transition-shadow outline-offset-2 hover:shadow-suche has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-gruen lg:rounded-[24px]">
      <div className="relative aspect-[288/184] overflow-hidden rounded-bild">
        <Image
          src={geraet.foto}
          alt=""
          fill
          preload={vorrang}
          sizes="(min-width: 1024px) 288px, (min-width: 640px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col px-1.5 pt-4 pb-2">
        <Titel className="text-[18px] leading-tight font-semibold text-schrift lg:text-[21px]">
          <Link
            href={geraetAdresse(geraet)}
            className="focus-visible:outline-none after:absolute after:inset-0 after:rounded-karte after:content-['']"
          >
            {geraet.name}
          </Link>
        </Titel>
        <p className="mt-2 text-klein text-grau lg:mt-3 lg:text-[17px]">
          {geraet.verleiht} · {geraet.ort}
        </p>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-4 lg:pt-5">
          <p className="text-[20px] font-bold text-gruen lg:text-[24px]">{preisText(geraet)}</p>
          <p className="shrink-0 text-klein font-semibold text-gruen lg:text-[17px]" aria-hidden="true">
            Ansehen →
          </p>
        </div>
      </div>
    </article>
  );
}
