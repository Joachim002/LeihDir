import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Banknote, Leaf, MapPin, MessageCircle } from "lucide-react";
import GeraeteKarte from "@/components/GeraeteKarte";
import Suchleiste from "@/components/Suchleiste";
import { findeGeraet, geraete, geraetAdresse, kategorien } from "@/lib/geraete";

const vorteile = [
  { icon: MapPin, titel: "Lokal verbunden", text: "Abholung in deiner Nähe" },
  { icon: Leaf, titel: "Klare Mietpreise", text: "Kosten vor der Anfrage sehen" },
  { icon: MessageCircle, titel: "Direkter Kontakt", text: "Termine gemeinsam abstimmen" },
];

const beliebt = ["akkuschrauber", "kamera", "sup-board", "beamer"];

const rezensionen = [
  { text: "Super einfach und eine tolle Alternative zum Kaufen!", name: "Lukas M." },
  { text: "Ich finde immer genau das, was ich gerade brauche.", name: "Julia S." },
  { text: "Nachhaltig, günstig und unkompliziert – top!", name: "Daniel K." },
];

const schritte = [
  { nr: "01", titel: "Finden", text: "Entdecke Dinge in deiner Nähe." },
  { nr: "02", titel: "Anfragen", text: "Wähle Abholtag und Uhrzeit und schick deine Anfrage." },
  { nr: "03", titel: "Abholen", text: "Die Zusage kommt per Mail." },
  { nr: "04", titel: "Zurückgeben", text: "Gib den Gegenstand wie vereinbart zurück." },
];

const vertrauen = [
  {
    icon: Banknote,
    titel: "Kosten verstehen",
    text: "Den Mietpreis pro Tag siehst du vor der Anfrage. Alles Weitere klärst du per Mail mit der verleihenden Person.",
  },
  {
    icon: MapPin,
    titel: "Übergabe abstimmen",
    text: "Kläre Abholung, Rückgabe und Treffpunkt direkt mit der verleihenden Person.",
  },
  {
    icon: MessageCircle,
    titel: "In Kontakt bleiben",
    text: "Bei Fragen antworte auf die Mail mit der Zusage und prüfe die vereinbarten Details vor der Übergabe.",
  },
];

const textlink = "inline-flex min-h-11 items-center font-semibold text-gruen hover:underline";

export default function Home() {
  const fokus = findeGeraet("akkuschrauber") ?? geraete[0];
  const beliebteGeraete = beliebt.map((adresse) => findeGeraet(adresse)).filter((g) => g !== undefined);

  return (
    <>
      {/* 1 + 2 · Kopfbereich mit Suche */}
      <section aria-labelledby="titel-start" className="relative lg:mb-[45px]">
        <div className="absolute inset-0 overflow-hidden bg-dunkelgruen">
          <Image
            src="/bilder/start/kopfbereich.jpg"
            alt=""
            fill
            preload
            sizes="100vw"
            className="object-cover object-[70%_center]"
          />
          <div className="absolute inset-0 bg-dunkelgruen/80 lg:bg-transparent lg:bg-linear-to-r lg:from-dunkelgruen/95 lg:from-0% lg:via-dunkelgruen/70 lg:via-50% lg:to-dunkelgruen/5 lg:to-100%" />
        </div>

        <div className="rahmen relative flex flex-col pt-7 pb-8 lg:h-[640px] lg:pt-[76px] lg:pb-0">
          <p className="text-klein font-semibold tracking-[0.08em] text-hell lg:pl-1 lg:text-[17px]">
            LEIHDIR. FÜR DEINEN ALLTAG.
          </p>
          <h1
            id="titel-start"
            className="mt-3 text-[38px] leading-[1.08] font-bold tracking-[-0.04em] text-weiss lg:mt-[30px] lg:max-w-[770px] lg:text-[78px] lg:leading-[84px]"
          >
            Weniger besitzen.
            <br />
            Mehr erleben.
          </h1>
          <p className="mt-3 text-gross text-weiss lg:mt-[31px] lg:pl-1 lg:text-[27px] lg:leading-9">
            Alles, was du brauchst.
            <br />
            Genau dann, wenn du es brauchst.
          </p>

          <Suchleiste className="order-4 mt-5 lg:absolute lg:inset-x-[calc(2rem+24px)] lg:bottom-0 lg:mt-0 lg:translate-y-1/2" />

          <div className="order-5 mt-5 flex flex-wrap items-center gap-x-8 gap-y-2 lg:order-none lg:mt-[54px] lg:pl-1">
            <Link
              href="/geraete"
              className="knopf bg-hell text-dunkelgruen lg:h-16 lg:w-[252px] lg:text-[20px]"
            >
              Jetzt ausleihen
            </Link>
            <Link
              href="/so-funktionierts"
              className="inline-flex min-h-11 items-center text-text font-semibold text-weiss hover:underline lg:text-[20px]"
            >
              So funktioniert’s →
            </Link>
          </div>
        </div>
      </section>

      {/* 3 · Vorteile */}
      <section aria-label="Vorteile" className="rahmen mt-8 lg:mt-[42px]">
        <ul className="flex flex-col gap-5 rounded-karte border border-rand bg-weiss p-5 lg:h-[106px] lg:flex-row lg:items-center lg:gap-0 lg:rounded-[18px] lg:px-[27px] lg:py-0">
          {vorteile.map(({ icon: Icon, titel, text }) => (
            <li key={titel} className="flex items-center gap-4 lg:flex-1">
              <Icon className="h-8 w-8 shrink-0 text-gruen lg:h-[38px] lg:w-[38px]" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="text-gross font-semibold text-gruen lg:text-[23px] lg:leading-tight">{titel}</p>
                <p className="text-text text-grau lg:mt-1 lg:text-[20px] lg:leading-tight">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <Link href="/sicherheit" className={`${textlink} mt-2 text-klein lg:mt-1.5 lg:text-[17px]`}>
          Wie LeihDir funktioniert und worauf du achten solltest →
        </Link>
      </section>

      {/* 4 · Kategorien */}
      <section aria-labelledby="titel-kategorien" className="rahmen mt-12 lg:mt-[60px]">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between">
          <h2
            id="titel-kategorien"
            className="text-titel font-bold tracking-[-0.03em] text-dunkelgruen lg:text-[48px] lg:leading-tight"
          >
            Entdecke deine Möglichkeiten.
          </h2>
          <Link href="/kategorien" className={`${textlink} text-text lg:mr-6 lg:text-[19px]`}>
            Alle Kategorien →
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:mt-5 lg:grid-cols-6 lg:gap-[19px]">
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
      </section>

      {/* 5 · Im Fokus */}
      <section aria-labelledby="titel-fokus" className="rahmen mt-12 lg:mt-[66px]">
        <div className="flex flex-col gap-6 rounded-karte bg-band p-6 lg:min-h-[538px] lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:rounded-[28px] lg:py-[45px] lg:pr-6 lg:pl-12">
          <div className="lg:max-w-[630px]">
            <p className="text-klein font-semibold text-gruen lg:text-[17px]">IM FOKUS</p>
            <h2
              id="titel-fokus"
              className="mt-3 text-[32px] leading-[1.1] font-bold tracking-[-0.038em] text-dunkelgruen lg:mt-6 lg:text-[56px] lg:leading-[61.6px]"
            >
              Große Ideen.
              <br />
              Kleine Mietpreise.
            </h2>
            <p className="mt-4 text-unterueberschrift font-semibold text-dunkelgruen lg:mt-6 lg:text-[27px]">
              Bosch Professional Akkuschrauber
            </p>
            <p className="mt-2 max-w-[550px] text-text text-grau lg:mt-4 lg:text-[22px] lg:leading-snug">
              Für dein nächstes Projekt. Leihen statt kaufen – ganz in deiner Nähe.
            </p>
            <p className="mt-4 text-[24px] font-semibold text-gruen lg:mt-7 lg:text-[31px]">8 € / Tag</p>
            <Link href={geraetAdresse(fokus)} className="knopf mt-5 lg:mt-6 lg:w-[314px] lg:text-[20px]">
              Bohrmaschine entdecken
            </Link>
          </div>
          <div className="relative aspect-[628/426] w-full overflow-hidden rounded-[24px] lg:w-[628px] lg:shrink-0">
            <Image
              src={fokus.foto}
              alt=""
              fill
              sizes="(min-width: 1024px) 628px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 6 · Beliebt in deiner Nähe */}
      <section aria-labelledby="titel-beliebt" className="rahmen mt-12 lg:mt-[72px]">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2
              id="titel-beliebt"
              className="text-titel font-bold tracking-[-0.035em] text-dunkelgruen lg:text-[46px] lg:leading-tight"
            >
              Beliebt in deiner Nähe
            </h2>
            <p className="mt-1 text-text text-grau lg:mt-2 lg:text-[20px]">Beispielangebote · Preise pro Tag</p>
          </div>
          <Link href="/geraete" className={`${textlink} text-text lg:mt-3 lg:mr-12 lg:text-[19px]`}>
            Alle Angebote →
          </Link>
        </div>
        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-6 lg:grid-cols-4 lg:gap-6">
          {beliebteGeraete.map((geraet) => (
            <li key={geraet.adresse}>
              <GeraeteKarte geraet={geraet} />
            </li>
          ))}
        </ul>
      </section>

      {/* 7 · Was unsere Nutzer:innen sagen */}
      <section aria-labelledby="titel-rezensionen" className="mt-12 bg-band py-10 lg:mt-16 lg:py-[33px] lg:pb-[25px]">
        <div className="rahmen">
          <p className="text-klein font-semibold text-gruen lg:text-[16px]">ERFAHRUNGEN AUS DER NACHBARSCHAFT</p>
          <h2
            id="titel-rezensionen"
            className="mt-1 text-titel font-bold tracking-[-0.035em] text-dunkelgruen lg:text-[46px] lg:leading-tight"
          >
            Was unsere Nutzer:innen sagen
          </h2>
          <p className="mt-1 text-text text-grau lg:mt-1.5 lg:text-[19px]">Beispielrezensionen für den Designprototyp</p>
          <ul className="mt-5 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-3 lg:gap-6">
            {rezensionen.map((rezension) => (
              <li key={rezension.name}>
                <figure className="flex h-full flex-col rounded-karte border border-rand bg-weiss px-6 pt-2 pb-4 shadow-karte lg:min-h-[252px] lg:rounded-[24px]">
                  <span aria-hidden="true" className="font-zitat text-[64px] leading-none text-gruen">
                    “
                  </span>
                  <blockquote className="text-gross font-medium tracking-[-0.02em] text-dunkelgruen lg:mt-1 lg:text-[23px] lg:leading-snug">
                    {rezension.text}
                  </blockquote>
                  <figcaption className="mt-auto border-t border-rand pt-3 lg:pt-4">
                    <span className="block text-text font-semibold text-schrift lg:text-[19px]">{rezension.name}</span>
                    <span className="block text-klein text-grau lg:text-[14px]">Beispielrezension</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8 · So funktioniert’s */}
      <section aria-labelledby="titel-schritte" className="rahmen mt-12 lg:mt-[71px]">
        <div className="auf-dunkel flex flex-col gap-6 rounded-karte bg-dunkelgruen p-6 text-weiss lg:min-h-[540px] lg:flex-row lg:justify-between lg:rounded-[28px] lg:py-5 lg:pr-5 lg:pl-9">
          <div className="lg:pt-[14px]">
            <p className="text-klein font-bold text-hell lg:text-[16px]">SO FUNKTIONIERT’S</p>
            <h2
              id="titel-schritte"
              className="mt-2 text-titel font-bold tracking-[-0.035em] lg:mt-3 lg:text-[48px] lg:leading-tight"
            >
              Leihen statt kaufen.
            </h2>
            <ol className="mt-5 flex flex-col gap-5 lg:mt-4 lg:gap-[22px]">
              {schritte.map((schritt) => (
                <li key={schritt.nr} className="flex gap-4 lg:gap-0">
                  <span className="w-8 shrink-0 text-unterueberschrift font-bold text-hell lg:w-16 lg:text-[23px]">
                    {schritt.nr}
                  </span>
                  <span>
                    <span className="block text-unterueberschrift font-semibold lg:text-[23px]">{schritt.titel}</span>
                    <span className="mt-0.5 block text-text lg:text-[19px]">{schritt.text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <Link
              href="/so-funktionierts"
              className="mt-4 inline-flex min-h-11 items-center text-text font-semibold hover:underline lg:mt-[30px] lg:text-[19px]"
            >
              Mehr erfahren →
            </Link>
          </div>
          <div className="relative aspect-[480/500] w-full overflow-hidden rounded-[18px] lg:w-[480px] lg:shrink-0">
            <Image
              src="/bilder/start/uebergabe.jpg"
              alt=""
              fill
              sizes="(min-width: 1024px) 480px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 9 · Mit einem guten Gefühl ausleihen */}
      <section aria-labelledby="titel-vertrauen" className="rahmen mt-12 mb-12 lg:mt-[49px] lg:mb-[74px]">
        <p className="text-klein font-semibold text-gruen lg:text-[15px]">SICHER UND TRANSPARENT</p>
        <h2
          id="titel-vertrauen"
          className="mt-1 text-titel font-bold tracking-[-0.035em] text-schrift lg:text-[46px] lg:leading-tight"
        >
          Mit einem guten Gefühl ausleihen
        </h2>
        <ul className="mt-5 grid grid-cols-1 gap-4 lg:mt-[18px] lg:grid-cols-3 lg:gap-6">
          {vertrauen.map(({ icon: Icon, titel, text }) => (
            <li key={titel}>
              <article className="flex h-full flex-col rounded-karte border border-rand bg-weiss p-5 shadow-karte lg:min-h-[222px] lg:rounded-[24px] lg:p-[19px]">
                <span className="flex h-[50px] w-[50px] items-center justify-center rounded-pille bg-hell">
                  <Icon className="h-7 w-7 text-gruen" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-unterueberschrift font-semibold text-dunkelgruen lg:text-[23px]">{titel}</h3>
                <p className="mt-2 text-text text-grau lg:text-[17px] lg:leading-snug">{text}</p>
                <Link href="/sicherheit" className={`${textlink} mt-auto pt-1 text-text lg:text-[18px]`}>
                  Mehr erfahren →
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
