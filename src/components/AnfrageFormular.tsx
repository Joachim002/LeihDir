"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import {
  anfrageMailto,
  heuteInWien,
  jetztInWien,
  pruefeAnfrage,
  type AnfrageFehler,
  type AnfrageFelder,
} from "@/lib/anfrage";

type GeraetInfo = {
  name: string;
  verleiht: string;
  ort: string;
  foto: string;
  preisBetrag: string;
  preisEinheit?: string;
  seite: string; // Adresse der Geräteseite
};

// Alle Anfragen gehen an diese eine Adresse (in .env.local und bei Vercel hinterlegt).
const EMPFAENGER = process.env.NEXT_PUBLIC_LEIHANFRAGE_EMPFAENGER ?? "";

// „heute“ gibt es erst im Browser (Zeitzone Wien); beim Bauen auf dem Server ist es leer.
const nieAendern = () => () => {};
function useHeute() {
  return useSyncExternalStore(nieAendern, () => heuteInWien(), () => "");
}

// Formular „Deine Anfrage“ und danach „Fast geschafft!“ (INN-17, Figma „V3 · 06“ und „V3 · 07“).
export default function AnfrageFormular({ geraet }: { geraet: GeraetInfo }) {
  const heute = useHeute();
  const [gewaehlterTag, setGewaehlterTag] = useState<string | null>(null);
  const [fehler, setFehler] = useState<AnfrageFehler>({});
  const [gesendet, setGesendet] = useState<{ email: string; mailto: string } | null>(null);
  const [ohneEmpfaenger, setOhneEmpfaenger] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const abholtag = gewaehlterTag ?? heute;
  const preis = geraet.preisEinheit ? `${geraet.preisBetrag} ${geraet.preisEinheit}` : geraet.preisBetrag;

  function absenden(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const daten = new FormData(event.currentTarget);
    const felder: AnfrageFelder = {
      abholtag: String(daten.get("abholtag") ?? ""),
      uhrzeit: String(daten.get("uhrzeit") ?? ""),
      name: String(daten.get("name") ?? ""),
      email: String(daten.get("email") ?? ""),
    };
    const jetzt = new Date();
    const heuteJetzt = heuteInWien(jetzt);
    const neueFehler = pruefeAnfrage(felder, heuteJetzt, jetztInWien(jetzt));
    setFehler(neueFehler);

    const erstesFeld = (["abholtag", "uhrzeit", "name", "email"] as const).find((feld) => neueFehler[feld]);
    if (erstesFeld) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="${erstesFeld}"]`)?.focus();
      return;
    }

    // Ohne Empfänger käme die Anfrage nirgends an: dann keine Mail-App und kein „Fast geschafft!“.
    if (!EMPFAENGER) {
      setOhneEmpfaenger(true);
      return;
    }

    const mailto = anfrageMailto(EMPFAENGER, geraet.name, felder, heuteJetzt);
    window.location.href = mailto;
    setGesendet({ email: felder.email.trim(), mailto });
    window.scrollTo({ top: 0 });
  }

  if (gesendet) {
    return (
      <div className="rahmen pt-6 pb-10 lg:pt-[50px] lg:pb-[70px]">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[812fr_430fr] lg:items-start lg:gap-[78px]">
          <section className="rounded-karte border border-rand bg-weiss p-5 shadow-karte lg:rounded-[24px] lg:p-[27px]">
            <div className="flex items-center gap-4 lg:gap-6">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-hell lg:size-[68px]">
                <Clock aria-hidden="true" className="size-6 text-gruen lg:size-[30px]" strokeWidth={2} />
              </span>
              <h1 className="text-titel font-bold text-schrift">Fast geschafft!</h1>
            </div>

            <p className="mt-6 text-[20px] leading-tight font-bold text-schrift lg:mt-10 lg:text-[30px]">
              Tippe in deiner Mail-App auf „Senden“.
            </p>
            <p className="mt-3 text-gross break-words text-grau lg:mt-5">
              Die Zusage kommt per Mail an <strong className="font-semibold text-schrift">{gesendet.email}</strong>.
            </p>

            {EMPFAENGER && (
              <div className="mt-6 rounded-[14px] bg-hell p-4 lg:mt-11 lg:px-[22px] lg:py-6">
                <p className="text-[18px] font-semibold text-gruen lg:text-[22px]">Keine Mail-App geöffnet?</p>
                <p className="mt-1 text-text break-words text-grau">
                  Schreib direkt an{" "}
                  <a href={gesendet.mailto} className="font-semibold text-gruen underline underline-offset-2">
                    {EMPFAENGER}
                  </a>
                  .
                </p>
              </div>
            )}

            <Link href="/geraete" className="knopf mt-6 w-full lg:mt-8">
              Alle Geräte ansehen
            </Link>
          </section>

          <GeraetZeile geraet={geraet} preis={preis} />
          <GeraetKarte geraet={geraet} />
        </div>
      </div>
    );
  }

  return (
    <div className="rahmen pt-6 pb-10 lg:pt-8 lg:pb-[70px]">
      <Link
        href={geraet.seite}
        className="inline-flex min-h-11 items-center gap-2 text-text font-semibold text-gruen hover:underline"
      >
        <span aria-hidden="true">‹</span> {geraet.name}
      </Link>
      <h1 className="mt-1 text-titel font-bold tracking-[-0.02em] text-dunkelgruen lg:mt-2">Deine Anfrage</h1>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-3 lg:grid-cols-[812fr_430fr] lg:items-start lg:gap-[78px]">
        <div className="flex flex-col gap-4 lg:contents">
          <GeraetZeile geraet={geraet} preis={preis} />

          <form
            ref={formRef}
            onSubmit={absenden}
            noValidate
            aria-label="Anfrage"
            className="rounded-karte border border-rand bg-weiss p-4 shadow-karte lg:rounded-[24px] lg:p-[27px]"
          >
            <div className="grid grid-cols-2 gap-3 lg:gap-5">
              <Feld
                name="abholtag"
                label="Abholtag"
                type="date"
                fehler={fehler.abholtag}
                value={abholtag}
                min={heute || undefined}
                onChange={(wert) => setGewaehlterTag(wert)}
              />
              <Feld name="uhrzeit" label="Uhrzeit" type="time" fehler={fehler.uhrzeit} />
            </div>
            <div className="mt-4 lg:mt-5">
              <Feld name="name" label="Name" type="text" autoComplete="name" fehler={fehler.name} />
            </div>
            <div className="mt-4 lg:mt-5">
              <Feld
                name="email"
                label="E-Mail"
                type="email"
                autoComplete="email"
                inputMode="email"
                fehler={fehler.email}
              />
            </div>

            <button type="submit" className="knopf mt-6 w-full cursor-pointer lg:mt-8">
              Mail-App öffnen
            </button>
            {ohneEmpfaenger && (
              <p role="alert" className="mt-3 text-klein text-fehler">
                Anfragen sind gerade nicht möglich. Versuch es bitte später noch einmal.
              </p>
            )}
            <p className="mt-3 text-klein text-grau lg:mt-5">
              Noch keine verbindliche Buchung. Deine Anfrage geht als Mail an die verleihende Person.
            </p>
          </form>

          <GeraetKarte geraet={geraet} />
        </div>
      </div>
    </div>
  );
}

type FeldProps = {
  name: keyof AnfrageFelder;
  label: string;
  type: "date" | "time" | "text" | "email";
  fehler?: string;
  value?: string;
  min?: string;
  autoComplete?: string;
  inputMode?: "email";
  onChange?: (wert: string) => void;
};

// Eingabefeld nach INN-14: Beschriftung darüber (14 Semibold), Feld 48 px, Fehlertext darunter in Fehler-Rot.
function Feld({ name, label, type, fehler, value, min, autoComplete, inputMode, onChange }: FeldProps) {
  const id = `anfrage-${name}`;
  const fehlerId = `${id}-fehler`;
  return (
    <div className="flex min-w-0 flex-col">
      <label htmlFor={id} className="text-klein font-semibold text-schrift">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        min={min}
        autoComplete={autoComplete}
        inputMode={inputMode}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        aria-invalid={fehler ? true : undefined}
        aria-describedby={fehler ? fehlerId : undefined}
        className={`mt-1.5 h-feld w-full min-w-0 appearance-none rounded-feld border bg-weiss px-3 text-text text-schrift lg:h-14 lg:px-4 ${
          fehler ? "border-fehler" : "border-rand"
        }`}
      />
      {fehler && (
        <p id={fehlerId} className="mt-1.5 text-klein text-fehler">
          {fehler}
        </p>
      )}
    </div>
  );
}

// Handy: flache Zeile mit kleinem Foto, Name und „Stiege 2 · 8 € pro Tag“.
function GeraetZeile({ geraet, preis }: { geraet: GeraetInfo; preis: string }) {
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

// Desktop: schmale Karte rechts mit Foto, Name, „Lukas M. · Stiege 2“ und Preis.
function GeraetKarte({ geraet }: { geraet: GeraetInfo }) {
  return (
    <section
      aria-label="Gerät"
      className="hidden rounded-[24px] border border-rand bg-weiss p-[19px] shadow-karte lg:block"
    >
      <div className="relative aspect-[392/220] overflow-hidden rounded-bild">
        <Image src={geraet.foto} alt={geraet.name} fill preload sizes="392px" className="object-cover" />
      </div>
      <p className="mt-6 text-[25px] leading-tight font-bold text-schrift">{geraet.name}</p>
      <p className="mt-1.5 text-gross text-grau">
        {geraet.verleiht} · {geraet.ort}
      </p>
      <p className="mt-5 border-t border-linie pt-5 text-[28px] leading-tight font-bold text-gruen">
        {geraet.preisEinheit ? (
          <>
            {geraet.preisBetrag} <span className="text-gross font-normal text-grau">{geraet.preisEinheit}</span>
          </>
        ) : (
          geraet.preisBetrag
        )}
      </p>
    </section>
  );
}
