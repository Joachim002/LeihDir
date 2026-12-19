import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import GeraeteKarte from "@/components/GeraeteKarte";
import LadeFehler from "@/components/LadeFehler";
import Suchleiste from "@/components/Suchleiste";
import { geraetAdresse, kategorien, ladeGeraete, preisText, type Geraet } from "@/lib/geraete";

// Alle sechs Kategorien werden beim Build fertig gebaut. Andere Adressen zeigen not-found.tsx.
export function generateStaticParams() {
  return kategorien.map((kategorie) => ({ kategorie: kategorie.adresse }));
}

function findeKategorie(adresse: string) {
  return kategorien.find((kategorie) => kategorie.adresse === adresse);
}

export async function generateMetadata({ params }: PageProps<"/kategorien/[kategorie]">): Promise<Metadata> {
  const { kategorie: adresse } = await params;
  const kategorie = findeKategorie(adresse);
  if (!kategorie) return { title: "Seite nicht gefunden" };
  return { title: kategorie.adresse === "werkzeug" ? "Werkzeuge" : kategorie.name };
}

// Eine Kategorie (INN-18): „Werkzeuge“ nach Figma „V3 · 03 Werkzeuge“,
// die anderen fünf nach der Vorlage aus „Kategorie Technik“ und „Kategorie Haushalt“.
export default async function KategoriePage({ params }: PageProps<"/kategorien/[kategorie]">) {
  const { kategorie: adresse } = await params;
  const kategorie = findeKategorie(adresse);
  if (!kategorie) notFound();

  const geraete = await ladeGeraete();
  const liste = geraete?.filter((geraet) => geraet.kategorie === kategorie.name) ?? null;

  return (
    <div className="rahmen pt-6 pb-12 lg:pt-8 lg:pb-[50px]">
      <Link
        href="/kategorien"
        className="inline-flex min-h-11 items-center gap-2 text-text font-semibold text-gruen hover:underline lg:text-[19px]"
      >
        <span aria-hidden="true">‹</span> Alle Kategorien
      </Link>
      {liste === null ? (
        <>
          <h1 className="mt-2 text-titel font-bold tracking-[-0.02em] text-dunkelgruen lg:mt-4 lg:text-[44px] lg:leading-tight">
            {kategorie.adresse === "werkzeug" ? "Werkzeuge" : kategorie.name} in deiner Nähe
          </h1>
          <LadeFehler className="mt-6 lg:mt-8" />
        </>
      ) : kategorie.adresse === "werkzeug" ? (
        <Werkzeuge liste={liste} />
      ) : (
        <Kategorie name={kategorie.name} liste={liste} />
      )}
    </div>
  );
}

const textlink = "inline-flex min-h-11 items-center font-semibold text-gruen hover:underline";

function Werkzeuge({ liste }: { liste: Geraet[] }) {
  const filter = [
    { titel: "Kategorie", wert: "Werkzeug", gruen: true },
    { titel: "Standort", wert: "Wien" },
    { titel: "Tagespreis", wert: "Ab 8 €" },
  ];

  return (
    <>
      <h1 className="mt-2 text-titel font-bold tracking-[-0.02em] text-dunkelgruen lg:mt-4 lg:text-[44px] lg:leading-tight">
        Werkzeuge in deiner Nähe
      </h1>
      <p className="mt-1 text-gross text-grau lg:mt-2">Finde das passende Werkzeug für dein Projekt.</p>

      <Suchleiste className="mt-5 lg:mt-[30px]" />

      <div className="mt-8 lg:mt-[36px] lg:flex lg:items-start lg:gap-[30px]">
        {/* Karte „Filter“: nur Anzeige, nur am Desktop */}
        <aside
          aria-label="Filter"
          className="hidden w-[282px] shrink-0 rounded-[24px] border border-rand bg-weiss px-[23px] pt-[18px] pb-7 shadow-karte lg:mt-[7px] lg:block"
        >
          <p className="text-[27px] font-bold text-schrift">Filter</p>
          <dl className="mt-3 border-t border-linie">
            {filter.map(({ titel, wert, gruen }) => (
              <div key={titel} className="border-b border-linie pt-6 pb-5">
                <dt className="text-[18px] font-semibold text-schrift">{titel}</dt>
                <dd className={`mt-2 text-[20px] ${gruen ? "text-gruen" : "text-schrift"}`}>{wert}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-7 text-[20px] text-grau">Beispielangebote</p>
        </aside>

        <section aria-labelledby="titel-angebote" className="flex-1">
          <h2 id="titel-angebote" className="text-kartentitel font-semibold text-schrift lg:text-[24px]">
            Werkzeugangebote
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-5 lg:grid-cols-3 lg:gap-6">
            <ul className="contents">
              {liste.map((geraet, index) => (
                <li key={geraet.adresse}>
                  <GeraeteKarte geraet={geraet} vorrang={index === 0} />
                </li>
              ))}
            </ul>
            <aside
              aria-labelledby="titel-vor-dem-ausleihen"
              className="self-start rounded-karte bg-hell p-5 sm:col-span-2 lg:p-6"
            >
              <h3 id="titel-vor-dem-ausleihen" className="text-unterueberschrift font-semibold text-gruen lg:text-[24px]">
                Vor dem Ausleihen
              </h3>
              <p className="mt-3 text-gross text-grau lg:mt-5">
                Prüfe Mietpreis, Zustand und Abholbedingungen. Vereinbare offene Fragen direkt mit der verleihenden
                Person.
              </p>
              <Link href="/sicherheit" className={`${textlink} mt-2 text-text lg:mt-3 lg:text-[18px]`}>
                Sicherheit &amp; Hilfe →
              </Link>
            </aside>
          </div>
        </section>
      </div>
    </>
  );
}

function Kategorie({ name, liste }: { name: string; liste: Geraet[] }) {
  // Eine Karte: Fläche „Entdecke mehr.“ rechts daneben. Zwei Karten: Fläche darunter über die ganze Breite.
  const flaecheDaneben = liste.length % 2 === 1;

  return (
    <>
      <h1 className="mt-2 text-titel font-bold tracking-[-0.02em] text-dunkelgruen lg:mt-5 lg:leading-tight">
        {name} in deiner Nähe
      </h1>
      <p className="mt-1 text-gross text-grau lg:mt-2 lg:text-[21px]">Entdecke die Beispielangebote dieser Kategorie.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:mt-[38px] lg:grid-cols-2 lg:gap-6">
        <ul className="contents">
          {liste.map((geraet, index) => (
            <li key={geraet.adresse}>
              <GrosseKarte geraet={geraet} vorrang={index === 0} />
            </li>
          ))}
        </ul>
        <aside
          aria-labelledby="titel-entdecke-mehr"
          className={`rounded-karte bg-hell p-5 lg:px-7 lg:pt-[26px] ${
            flaecheDaneben
              ? "self-start lg:min-h-[320px] lg:pb-[50px]"
              : "lg:col-span-2 lg:mt-4 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:pb-7"
          }`}
        >
          <div>
            <h2 id="titel-entdecke-mehr" className="text-kartentitel font-semibold text-gruen lg:text-[32px]">
              Entdecke mehr.
            </h2>
            <p className={`mt-2 text-gross text-schrift ${flaecheDaneben ? "lg:mt-8 lg:text-[21px]" : "lg:text-[18px]"}`}>
              Noch mehr Geräte findest du bei den Werkzeugen.
            </p>
          </div>
          <Link
            href="/kategorien/werkzeug"
            className={`${textlink} mt-2 text-text lg:text-[19px] ${flaecheDaneben ? "lg:mt-[90px]" : "lg:mt-0 lg:mr-[120px] lg:shrink-0"}`}
          >
            Zu den Werkzeugen →
          </Link>
        </aside>
      </div>
    </>
  );
}

// Große Karte der Kategorieseiten: Foto, Name, Preis, „Stiege · Beispielangebot“. Die ganze Karte ist antippbar.
function GrosseKarte({ geraet, vorrang }: { geraet: Geraet; vorrang: boolean }) {
  return (
    <article className="relative flex h-full flex-col rounded-[24px] border border-rand bg-weiss p-[11px] shadow-karte transition-shadow outline-offset-2 hover:shadow-suche has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-gruen lg:min-h-[600px] lg:p-[21px]">
      <div className="relative aspect-[616/350] overflow-hidden rounded-bild">
        <Image
          src={geraet.foto}
          alt=""
          fill
          preload={vorrang}
          sizes="(min-width: 1384px) 616px, (min-width: 1024px) 46vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="px-1.5 pt-4 pb-3 lg:px-0 lg:pt-8">
        <h2 className="text-kartentitel font-semibold text-schrift">
          <Link
            href={geraetAdresse(geraet)}
            className="focus-visible:outline-none after:absolute after:inset-0 after:rounded-[24px] after:content-['']"
          >
            {geraet.name}
          </Link>
        </h2>
        <p className="mt-2 text-[20px] font-semibold text-gruen lg:mt-4 lg:text-[26px]">{preisText(geraet)}</p>
        <p className="mt-2 text-gross text-grau lg:mt-5">
          {geraet.ort}
          {geraet.beispiel && " · Beispielangebot"}
        </p>
      </div>
    </article>
  );
}
