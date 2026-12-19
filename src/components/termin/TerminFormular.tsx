"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { FeldMeldung, FeldRahmen, FormularFehler } from "@/components/konto/KontoFeld";
import type { BuchungStatus } from "@/lib/buchungen";
import { anfrageAbsagen, terminVorschlagen } from "@/lib/termin-aktionen";
import {
  HOECHSTENS_HINWEIS,
  HOECHSTENS_TREFFPUNKT,
  inWien,
  pruefeVorschlag,
  tageImZeitraum,
  tagKurz,
  type Vorschlag,
  type VorschlagFehler,
  type VorschlagFeld,
} from "@/lib/termin";

// „Termin vorschlagen“ für die verleihende Person (INN-46, ohne Figma-Frame; Felder wie bei Konto).
// Prüft im Browser für schnelle Meldungen; der Server und die Datenbank prüfen noch einmal.

type Props = {
  buchungId: string;
  von: string;
  bis: string;
  status: BuchungStatus;
  andererVorname: string;
  bisher: { abholung: string | null; rueckgabe: string | null; treffpunkt: string | null; hinweis: string | null };
};

function anfangswerte(von: string, bis: string, bisher: Props["bisher"]): Vorschlag {
  const abholung = bisher.abholung ? inWien(bisher.abholung) : null;
  const rueckgabe = bisher.rueckgabe ? inWien(bisher.rueckgabe) : null;
  return {
    abholTag: abholung?.tag ?? von,
    abholZeit: abholung?.uhrzeit ?? "",
    rueckTag: rueckgabe?.tag ?? bis,
    rueckZeit: rueckgabe?.uhrzeit ?? "",
    treffpunkt: bisher.treffpunkt ?? "",
    hinweis: bisher.hinweis ?? "",
  };
}

const eingabe = "mt-0.5 block w-full min-w-0 bg-transparent text-gross text-schrift focus:outline-none lg:mt-2";

export default function TerminFormular({ buchungId, von, bis, status, andererVorname, bisher }: Props) {
  const router = useRouter();
  const id = useId();
  const formular = useRef<HTMLFormElement>(null);
  const [offen, setOffen] = useState(status === "angefragt");
  const [werte, setWerte] = useState<Vorschlag>(() => anfangswerte(von, bis, bisher));
  const [fehler, setFehler] = useState<VorschlagFehler>({});
  const [meldung, setMeldung] = useState<string | undefined>();
  const [absagenFragen, setAbsagenFragen] = useState(false);
  const [laeuft, starten] = useTransition();
  const tage = tageImZeitraum(von, bis);

  function setze(feld: VorschlagFeld, wert: string) {
    setWerte((vorher) => ({ ...vorher, [feld]: wert }));
    if (fehler[feld] || (feld === "abholZeit" && fehler.rueckZeit)) {
      setFehler((vorher) => {
        const naechste = { ...vorher };
        delete naechste[feld];
        if (feld === "abholZeit" || feld === "abholTag" || feld === "rueckTag") delete naechste.rueckZeit;
        return naechste;
      });
    }
  }

  function fokusAufFehler(felder: VorschlagFehler) {
    const erstes = (["abholTag", "abholZeit", "rueckTag", "rueckZeit", "treffpunkt", "hinweis"] as const).find(
      (f) => felder[f],
    );
    if (erstes) formular.current?.querySelector<HTMLElement>(`[name="${erstes}"]`)?.focus();
  }

  function senden(event: FormEvent) {
    event.preventDefault();
    setMeldung(undefined);
    const pruefung = pruefeVorschlag(werte, von, bis);
    setFehler(pruefung);
    if (Object.keys(pruefung).length > 0) {
      fokusAufFehler(pruefung);
      return;
    }
    starten(async () => {
      const ergebnis = await terminVorschlagen(buchungId, werte).catch(() => null);
      if (!ergebnis) {
        setMeldung("Das hat nicht geklappt. Versuch es bitte gleich noch einmal.");
        return;
      }
      if (ergebnis.ok) {
        setOffen(false);
        router.refresh();
        return;
      }
      setMeldung(ergebnis.meldung);
      if (ergebnis.felder) {
        setFehler(ergebnis.felder);
        fokusAufFehler(ergebnis.felder);
      } else {
        // z. B. „Der Termin ist schon bestätigt.“ – den aktuellen Stand zeigen.
        router.refresh();
      }
    });
  }

  function absagen() {
    setMeldung(undefined);
    starten(async () => {
      const ergebnis = await anfrageAbsagen(buchungId).catch(() => null);
      if (ergebnis?.ok) {
        router.refresh();
        return;
      }
      setAbsagenFragen(false);
      setMeldung(ergebnis?.meldung ?? "Das hat nicht geklappt. Versuch es bitte gleich noch einmal.");
      router.refresh();
    });
  }

  const absageTeil = (
    <div className="mt-4 text-center">
      {absagenFragen ? (
        <div className="rounded-hinweis bg-beige p-4 text-left">
          <p className="text-text text-schrift">Möchtest du die Anfrage von {andererVorname} wirklich absagen?</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" onClick={absagen} disabled={laeuft} className="knopf flex-1 bg-fehler">
              Ja, absagen
            </button>
            <button
              type="button"
              onClick={() => setAbsagenFragen(false)}
              className="flex min-h-[var(--hoehe-knopf)] flex-1 items-center justify-center rounded-pille border border-gruen bg-weiss px-6 text-text font-semibold text-gruen"
            >
              Abbrechen
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setAbsagenFragen(true)}
          className="inline-flex min-h-11 items-center text-text font-semibold text-gruen underline hover:no-underline"
        >
          Anfrage absagen
        </button>
      )}
    </div>
  );

  // Bestätigt oder abgesagt: kein Formular mehr. Kam die Bestätigung meinem Vorschlag zuvor,
  // bleibt die Meldung („Der Termin ist schon bestätigt.“) stehen.
  if (status !== "angefragt" && status !== "vorgeschlagen") {
    return meldung ? (
      <p role="alert" className="rounded-hinweis bg-beige p-4 text-text font-medium text-schrift">
        {meldung}
      </p>
    ) : null;
  }

  if (!offen) {
    return (
      <section aria-label="Dein Vorschlag" className="rounded-karte border border-rand bg-weiss p-4 shadow-karte lg:rounded-[24px] lg:p-6">
        <p className="text-text text-grau">Dein Vorschlag ist bei {andererVorname}. Bis zur Bestätigung kannst du ihn ändern.</p>
        <FormularFehler text={meldung} />
        <button
          type="button"
          onClick={() => setOffen(true)}
          className="mt-4 flex min-h-[var(--hoehe-knopf)] w-full items-center justify-center rounded-pille border border-gruen bg-weiss px-8 text-text font-semibold text-gruen hover:bg-hell"
        >
          Vorschlag ändern
        </button>
        {absageTeil}
      </section>
    );
  }

  return (
    <section
      aria-labelledby={`${id}-titel`}
      className="rounded-karte border border-rand bg-weiss p-4 shadow-karte lg:rounded-[24px] lg:p-6"
    >
      <h2 id={`${id}-titel`} className="text-[20px] leading-tight font-bold text-schrift lg:text-[25px]">
        Termin vorschlagen
      </h2>
      <form ref={formular} onSubmit={senden} noValidate className="mt-3 grid grid-cols-2 gap-3 lg:mt-4">
        <fieldset className="col-span-2 grid grid-cols-2 gap-3">
          <legend className="sr-only">Abholung</legend>
          <div>
            <FeldRahmen fehler={Boolean(fehler.abholTag)}>
              <label htmlFor={`${id}-abholtag`} className="block text-klein font-semibold text-grau">
                Abholung
              </label>
              <select
                id={`${id}-abholtag`}
                name="abholTag"
                value={werte.abholTag}
                onChange={(e) => setze("abholTag", e.target.value)}
                aria-invalid={fehler.abholTag ? true : undefined}
                aria-describedby={fehler.abholTag ? `${id}-abholtag-fehler` : undefined}
                className={eingabe}
              >
                {tage.map((tag) => (
                  <option key={tag} value={tag}>
                    {tagKurz(tag)}
                  </option>
                ))}
              </select>
            </FeldRahmen>
            <FeldMeldung id={`${id}-abholtag`} fehler={fehler.abholTag} />
          </div>
          <div>
            <FeldRahmen fehler={Boolean(fehler.abholZeit)}>
              <label htmlFor={`${id}-abholzeit`} className="block text-klein font-semibold text-grau">
                Uhrzeit
              </label>
              <input
                id={`${id}-abholzeit`}
                name="abholZeit"
                type="time"
                step={900}
                value={werte.abholZeit}
                onChange={(e) => setze("abholZeit", e.target.value)}
                aria-invalid={fehler.abholZeit ? true : undefined}
                aria-describedby={fehler.abholZeit ? `${id}-abholzeit-fehler` : undefined}
                className={eingabe}
              />
            </FeldRahmen>
            <FeldMeldung id={`${id}-abholzeit`} fehler={fehler.abholZeit} />
          </div>
        </fieldset>

        <fieldset className="col-span-2 grid grid-cols-2 gap-3">
          <legend className="sr-only">Rückgabe</legend>
          <div>
            <FeldRahmen fehler={Boolean(fehler.rueckTag)}>
              <label htmlFor={`${id}-rucktag`} className="block text-klein font-semibold text-grau">
                Rückgabe
              </label>
              <select
                id={`${id}-rucktag`}
                name="rueckTag"
                value={werte.rueckTag}
                onChange={(e) => setze("rueckTag", e.target.value)}
                aria-invalid={fehler.rueckTag ? true : undefined}
                aria-describedby={fehler.rueckTag ? `${id}-rucktag-fehler` : undefined}
                className={eingabe}
              >
                {tage.map((tag) => (
                  <option key={tag} value={tag}>
                    {tagKurz(tag)}
                  </option>
                ))}
              </select>
            </FeldRahmen>
            <FeldMeldung id={`${id}-rucktag`} fehler={fehler.rueckTag} />
          </div>
          <div>
            <FeldRahmen fehler={Boolean(fehler.rueckZeit)}>
              <label htmlFor={`${id}-ruckzeit`} className="block text-klein font-semibold text-grau">
                Uhrzeit
              </label>
              <input
                id={`${id}-ruckzeit`}
                name="rueckZeit"
                type="time"
                step={900}
                value={werte.rueckZeit}
                onChange={(e) => setze("rueckZeit", e.target.value)}
                aria-invalid={fehler.rueckZeit ? true : undefined}
                aria-describedby={fehler.rueckZeit ? `${id}-ruckzeit-fehler` : undefined}
                className={eingabe}
              />
            </FeldRahmen>
          </div>
          {fehler.rueckZeit && (
            <p id={`${id}-ruckzeit-fehler`} className="col-span-2 -mt-1.5 text-klein text-fehler">
              {fehler.rueckZeit}
            </p>
          )}
        </fieldset>

        <div className="col-span-2">
          <FeldRahmen fehler={Boolean(fehler.treffpunkt)}>
            <label htmlFor={`${id}-treffpunkt`} className="block text-klein font-semibold text-grau">
              Treffpunkt
            </label>
            <input
              id={`${id}-treffpunkt`}
              name="treffpunkt"
              type="text"
              maxLength={HOECHSTENS_TREFFPUNKT + 20}
              placeholder="z. B. Stiege 2, Eingang"
              value={werte.treffpunkt}
              onChange={(e) => setze("treffpunkt", e.target.value)}
              aria-invalid={fehler.treffpunkt ? true : undefined}
              aria-describedby={fehler.treffpunkt ? `${id}-treffpunkt-fehler` : undefined}
              className={`${eingabe} placeholder:text-grau`}
            />
          </FeldRahmen>
          <FeldMeldung id={`${id}-treffpunkt`} fehler={fehler.treffpunkt} />
        </div>

        <div className="col-span-2">
          <FeldRahmen fehler={Boolean(fehler.hinweis)}>
            <label htmlFor={`${id}-hinweis`} className="block text-klein font-semibold text-grau">
              Hinweis (freiwillig)
            </label>
            <input
              id={`${id}-hinweis`}
              name="hinweis"
              type="text"
              maxLength={HOECHSTENS_HINWEIS + 20}
              placeholder="z. B. 0 € Kaution · Zahlung bei Abholung"
              value={werte.hinweis}
              onChange={(e) => setze("hinweis", e.target.value)}
              aria-invalid={fehler.hinweis ? true : undefined}
              aria-describedby={fehler.hinweis ? `${id}-hinweis-fehler` : undefined}
              className={`${eingabe} placeholder:text-grau`}
            />
          </FeldRahmen>
          <FeldMeldung id={`${id}-hinweis`} fehler={fehler.hinweis} />
        </div>

        <div className="col-span-2">
          <FormularFehler text={meldung} />
          <button type="submit" disabled={laeuft} className="knopf mt-2 w-full disabled:opacity-60">
            {laeuft ? "Wird gesendet …" : "Vorschlag senden"}
          </button>
          {status === "vorgeschlagen" && (
            <button
              type="button"
              onClick={() => {
                setOffen(false);
                setFehler({});
                setMeldung(undefined);
              }}
              className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-text font-semibold text-gruen"
            >
              Nicht ändern
            </button>
          )}
        </div>
      </form>
      {absageTeil}
    </section>
  );
}
