import Link from "next/link";
import { CalendarDays, ChevronDown, Clock } from "lucide-react";
import { anzahlTage, euro, tageText, zeitraumKurz, zeitraumLang } from "@/lib/anfrage";
import { istAbgesagt, vorname, type Buchung } from "@/lib/buchungen";
import { terminKurz } from "@/lib/termin";

// Rechte Karte im Chat (INN-46): „ANGEFRAGTER ZEITRAUM“ → „TERMINVORSCHLAG“ (Figma „V3 · 08b“)
// → „TERMIN BESTÄTIGT“ („V3 · 10“), bei einer Absage „ABGESAGT“. Am Handy eingeklappt über dem Chat.

type Props = { buchung: Buchung; ich: string };

function preisText(buchung: Buchung) {
  return buchung.gesamtpreis === null ? "Preis auf Anfrage" : euro(buchung.gesamtpreis);
}

function titel(buchung: Buchung) {
  if (istAbgesagt(buchung.status)) return "Abgesagt";
  if (buchung.status === "bestaetigt") return "Termin bestätigt";
  if (buchung.status === "vorgeschlagen") return "Terminvorschlag";
  return "Angefragter Zeitraum";
}

function hatTermin(buchung: Buchung): buchung is Buchung & { abholung: string; rueckgabe: string } {
  return (
    (buchung.status === "vorgeschlagen" || buchung.status === "bestaetigt") &&
    buchung.abholung !== null &&
    buchung.rueckgabe !== null
  );
}

export function absageText(buchung: Buchung, ich: string) {
  return buchung.leiherId === ich
    ? `${vorname(buchung.verleiherName)} kann „${buchung.geraetName}“ in diesem Zeitraum leider nicht verleihen.`
    : "Du hast diese Anfrage abgesagt.";
}

function Inhalt({ buchung, ich }: Props) {
  const preis = preisText(buchung);

  if (istAbgesagt(buchung.status)) {
    return (
      <div>
        <p className="text-gross text-schrift">{absageText(buchung, ich)}</p>
        {buchung.leiherId === ich && (
          <Link href={`/geraete/${buchung.geraetAdresse}/zeitraum`} className="knopf mt-5 w-full">
            Anderen Zeitraum wählen
          </Link>
        )}
      </div>
    );
  }

  if (!hatTermin(buchung)) {
    const tage = anzahlTage(buchung.von, buchung.bis);
    return (
      <div>
        <p className="text-[20px] leading-tight font-bold text-schrift lg:text-[25px]">{buchung.geraetName}</p>
        <p className="mt-3 text-gross font-semibold text-schrift lg:mt-4">{zeitraumLang(buchung.von, buchung.bis)}</p>
        <p className="mt-1 text-gross text-grau">{tageText(tage)}</p>
        <p className="mt-5 flex items-baseline justify-between gap-4 rounded-[14px] bg-hell px-4 py-4 lg:mt-8 lg:py-6">
          <span className="text-gross text-schrift">Mietpreis</span>
          <span className="text-[22px] font-bold text-gruen lg:text-[28px]">{preis}</span>
        </p>
      </div>
    );
  }

  return (
    <div>
      <dl>
        <div className="border-b border-linie pb-4 lg:pb-6">
          <dt className="text-[20px] leading-tight font-semibold text-schrift lg:text-[25px]">Abholung</dt>
          <dd className="mt-2 flex items-center gap-2.5 text-gross font-semibold text-schrift lg:mt-3">
            <CalendarDays aria-hidden="true" className="size-5 shrink-0 text-gruen" />
            {terminKurz(buchung.abholung)}
          </dd>
        </div>
        <div className="border-b border-linie py-4 lg:py-6">
          <dt className="text-[20px] leading-tight font-semibold text-schrift lg:text-[25px]">Rückgabe</dt>
          <dd className="mt-2 flex items-center gap-2.5 text-gross font-semibold text-schrift lg:mt-3">
            <Clock aria-hidden="true" className="size-5 shrink-0 text-gruen" />
            {terminKurz(buchung.rueckgabe)}
          </dd>
        </div>
        <div className="pt-4 lg:pt-6">
          <dt className="text-[20px] leading-tight font-semibold text-schrift lg:text-[25px]">Treffpunkt</dt>
          <dd className="mt-2 text-gross break-words text-grau lg:mt-3">{buchung.treffpunkt}</dd>
        </div>
      </dl>
      <div className="mt-5 rounded-[14px] bg-hell px-4 py-4 lg:mt-10 lg:py-5">
        <p className="flex items-baseline justify-between gap-4">
          <span className="text-gross text-gruen">Gesamtpreis</span>
          <span className="text-[22px] font-bold text-gruen lg:text-[28px]">{preis}</span>
        </p>
        {buchung.hinweis && <p className="mt-2 text-klein break-words text-grau">{buchung.hinweis}</p>}
      </div>
    </div>
  );
}

// Kurzzeile im eingeklappten Zustand am Handy.
function kurzZeile(buchung: Buchung) {
  if (istAbgesagt(buchung.status)) return zeitraumKurz(buchung.von, buchung.bis);
  if (hatTermin(buchung)) return `${terminKurz(buchung.abholung)} · ${buchung.treffpunkt}`;
  return `${zeitraumKurz(buchung.von, buchung.bis)} · ${preisText(buchung)}`;
}

export default function TerminKarte({ buchung, ich }: Props) {
  const ueberschrift = titel(buchung);
  return (
    <>
      {/* Handy: eingeklappt über den Nachrichten; ein Vorschlag oder eine Absage steht offen da */}
      <details
        open={buchung.status !== "angefragt"}
        className="group rounded-karte border border-rand bg-weiss shadow-karte lg:hidden"
      >
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 text-klein">
            <span className="font-semibold tracking-[0.02em] text-gruen uppercase">{ueberschrift}</span>
            <span className="block truncate text-schrift">{kurzZeile(buchung)}</span>
          </span>
          <ChevronDown aria-hidden="true" className="size-5 shrink-0 text-gruen transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-linie px-4 py-4">
          <Inhalt buchung={buchung} ich={ich} />
        </div>
      </details>

      {/* Desktop: Karte rechts */}
      <section
        aria-labelledby="termin-titel"
        className="hidden rounded-[24px] border border-rand bg-weiss p-6 shadow-karte lg:block"
      >
        <h2 id="termin-titel" className="text-klein font-semibold tracking-[0.02em] text-gruen uppercase">
          {ueberschrift}
        </h2>
        <div className="mt-5">
          <Inhalt buchung={buchung} ich={ich} />
        </div>
      </section>
    </>
  );
}
