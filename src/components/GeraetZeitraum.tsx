import Image from "next/image";
import { anzahlTage, euro, gesamtpreis, tageText, zeitraumKurz } from "@/lib/anfrage";

// Das Gerät neben Kalender, Übersicht und „Fast geschafft!“ (INN-44, Figma „V3 · 05c–07“, rechte Karte).
export type GeraetKurz = {
  name: string;
  foto: string;
  verleiht: string;
  ort: string;
  preisProTag: number | null;
};

export type Zeitraum = { von: string; bis: string };

function preisZeile(geraet: GeraetKurz, zeitraum: Zeitraum | null) {
  if (geraet.preisProTag === null) return "Preis auf Anfrage";
  if (!zeitraum) return `${geraet.preisProTag} € pro Tag`;
  return euro(gesamtpreis(geraet.preisProTag, anzahlTage(zeitraum.von, zeitraum.bis)) ?? 0);
}

// Handy: flache Zeile mit kleinem Foto, Name und „Stiege 2 · 8 € pro Tag“.
export function GeraetZeile({ geraet }: { geraet: GeraetKurz }) {
  const preis = geraet.preisProTag === null ? "Preis auf Anfrage" : `${geraet.preisProTag} € pro Tag`;
  return (
    <section
      aria-label="Gerät"
      className="flex items-center gap-3 rounded-karte border border-rand bg-weiss p-2.5 shadow-karte lg:hidden"
    >
      <div className="relative aspect-[4/3] w-[72px] shrink-0 overflow-hidden rounded-[12px]">
        <Image src={geraet.foto} alt="" fill sizes="72px" className="object-cover" />
      </div>
      <div className="min-w-0">
        <p className="text-text font-semibold break-words text-schrift">{geraet.name}</p>
        <p className="text-klein text-grau">
          {geraet.ort} · {preis}
        </p>
      </div>
    </section>
  );
}

// Desktop: Karte rechts mit Foto, Name, „Lukas M. · Stiege 2“, Zeitraum und Mietpreis.
export function GeraetKarte({
  geraet,
  zeitraum,
  hinweis = null,
}: {
  geraet: GeraetKurz;
  zeitraum: Zeitraum | null;
  hinweis?: string | null; // Hinweis aus dem bestätigten Termin, z. B. „0 € Kaution · Zahlung bei Abholung“
}) {
  const tage = zeitraum ? anzahlTage(zeitraum.von, zeitraum.bis) : 0;
  return (
    <section
      aria-label="Gerät"
      className="hidden rounded-[24px] border border-rand bg-weiss p-[19px] shadow-karte lg:block"
    >
      <div className="relative aspect-[363/138] overflow-hidden rounded-bild">
        <Image src={geraet.foto} alt={geraet.name} fill preload sizes="392px" className="object-cover" />
      </div>
      <p className="mt-6 text-[25px] leading-tight font-bold text-schrift">{geraet.name}</p>
      <p className="mt-1.5 text-gross text-grau">
        {geraet.verleiht} · {geraet.ort}
      </p>
      <div className="mt-5 border-t border-linie pt-5">
        <p className="text-gross text-schrift">
          {zeitraum ? `${zeitraumKurz(zeitraum.von, zeitraum.bis)} · ${tageText(tage)}` : "Noch kein Zeitraum gewählt"}
        </p>
        <p className="mt-3 flex items-baseline justify-between gap-4">
          <span className="text-gross text-schrift">Mietpreis</span>
          <span
            className={`font-bold text-gruen ${geraet.preisProTag === null || !zeitraum ? "text-[22px]" : "text-[28px]"}`}
          >
            {preisZeile(geraet, zeitraum)}
          </span>
        </p>
        {hinweis && <p className="mt-2 text-klein break-words text-grau">{hinweis}</p>}
      </div>
    </section>
  );
}
