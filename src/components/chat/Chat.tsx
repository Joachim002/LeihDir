"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, Volume2, VolumeX, WifiOff } from "lucide-react";
import { initialenAus } from "@/lib/konto";
import { nachrichtSenden } from "@/lib/chat/chat-aktionen";
import { MELDUNG_ZU_LANG, pruefeText, uhrzeit, type Nachricht } from "@/lib/chat/nachrichten";
import { useBuchungskanal } from "@/lib/chat/useBuchungskanal";
import { useLiveKanal } from "@/lib/chat/useLiveKanal";
import { chatGelesen } from "@/lib/chat/lesestand-aktionen";
import { istTonAus, setzeTonAus, TON_GEAENDERT } from "@/lib/chat/ton";
import { ZAHL_NEU } from "@/lib/chat/usePersonenkanal";

function tonAbonnieren(neu: () => void) {
  window.addEventListener(TON_GEAENDERT, neu);
  window.addEventListener("storage", neu);
  return () => {
    window.removeEventListener(TON_GEAENDERT, neu);
    window.removeEventListener("storage", neu);
  };
}

function spaeter(a: string, b: string) {
  return new Date(a).getTime() >= new Date(b).getTime();
}

type Eigene = Nachricht & { stand: "sendet" | "fehler" };

// Zeile in der Mitte des Verlaufs, z. B. „Lukas hat einen Termin vorgeschlagen.“ (INN-46).
// Sie entsteht auf dem Server aus den Zeitpunkten der Buchung, die nur die Datenbank schreibt.
export type Ereignis = { id: string; zeit: string; text: string };

type Props = {
  buchungId: string;
  ich: string;
  andere: { id: string; anzeigename: string; vorname: string };
  andereGelesenBis: string | null; // Lesestand der anderen Person (INN-47)
  untertitel: string; // „Bosch Akkuschrauber · Anfrage“
  leerText: string;
  abgesagt: boolean;
  anfang: Nachricht[];
  ereignisse?: Ereignis[];
  unten?: ReactNode; // „Termin bestätigen“ oder „Zur bestätigten Buchung“ unter dem Feld
  einrollen?: boolean; // Handy: beim Öffnen zum Chat rollen
};

function sortiert(liste: Iterable<Nachricht>) {
  return [...liste].sort((a, b) => a.erstellt_am.localeCompare(b.erstellt_am) || a.id.localeCompare(b.id));
}

// Chat zu einer Buchung (INN-45, Figma „V3 · 08a“). Der Verlauf kommt vom Server, Neues über den
// privaten Kanal. Eigene Nachrichten stehen sofort da (blass), bis die Datenbank sie gespeichert hat.
export default function Chat({
  buchungId,
  ich,
  andere,
  andereGelesenBis,
  untertitel,
  leerText,
  abgesagt,
  anfang,
  ereignisse = [],
  unten,
  einrollen = true,
}: Props) {
  const router = useRouter();
  const [gespeichert, setGespeichert] = useState<Map<string, Nachricht>>(
    () => new Map(anfang.map((n) => [n.id, n])),
  );
  const [eigene, setEigene] = useState<Eigene[]>([]);
  const [text, setText] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  const [amEnde, setAmEnde] = useState(true);
  const [gesehen, setGesehen] = useState(anfang.length);
  const liste = useRef<HTMLOListElement>(null);
  const feld = useRef<HTMLTextAreaElement>(null);
  const karte = useRef<HTMLElement>(null);
  const [gelesenBis, setGelesenBis] = useState(andereGelesenBis);
  const tonAus = useSyncExternalStore(tonAbonnieren, istTonAus, () => false);
  const live = useLiveKanal(buchungId, ich, andere.id);
  const markierenZeit = useRef<number | undefined>(undefined);

  // Chat als gelesen markieren – nur, wenn er wirklich zu sehen ist (INN-47). Kurz gesammelt,
  // damit mehrere Nachrichten auf einmal nur einen Aufruf brauchen.
  function markieren() {
    if (document.visibilityState !== "visible") return;
    window.clearTimeout(markierenZeit.current);
    markierenZeit.current = window.setTimeout(async () => {
      if (await chatGelesen(buchungId)) window.dispatchEvent(new Event(ZAHL_NEU));
    }, 300);
  }

  // Beim Öffnen und beim Zurückkehren in den Tab.
  useEffect(() => {
    markieren();
    function sichtbar() {
      if (document.visibilityState === "visible") markieren();
    }
    document.addEventListener("visibilitychange", sichtbar);
    return () => {
      document.removeEventListener("visibilitychange", sichtbar);
      window.clearTimeout(markierenZeit.current);
    };
    // Nur pro Buchung.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buchungId]);

  // Handy: beim Öffnen so rollen, dass Nachrichten, Feld und Knopf zusammen im Bild stehen.
  // Kurz warten: Next.js rollt nach einem Seitenwechsel selbst nach oben.
  useEffect(() => {
    if (!einrollen || !window.matchMedia("(max-width: 1023px)").matches) return;
    const zeit = window.setTimeout(() => karte.current?.scrollIntoView({ block: "end" }), 150);
    return () => window.clearTimeout(zeit);
    // Nur beim Öffnen der Seite.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function aufnehmen(neue: Nachricht[]) {
    if (neue.length === 0) return;
    if (neue.some((n) => n.absender_id !== ich)) {
      live.schreibtVorbei();
      markieren();
    }
    setGespeichert((vorher) => {
      const naechste = new Map(vorher);
      neue.forEach((n) => naechste.set(n.id, n));
      return naechste;
    });
    setEigene((vorher) => vorher.filter((e) => !neue.some((n) => n.id === e.id)));
  }

  // Buchung geändert (Vorschlag, Bestätigung, Absage): Seite neu vom Server lesen, ohne Neuladen.
  const verbindung = useBuchungskanal(
    buchungId,
    aufnehmen,
    () => router.refresh(),
    (person, bis) => {
      if (person === andere.id) setGelesenBis(bis);
    },
  );

  // Gespeicherte nach Zeit, danach die eigenen, die noch unterwegs sind.
  const alle = useMemo(() => {
    const offen = eigene.filter((e) => !gespeichert.has(e.id));
    return [...sortiert(gespeichert.values()), ...offen];
  }, [gespeichert, eigene]);

  // Nachrichten und Zeilen in der Mitte nach Zeit; Nachrichten unterwegs bleiben am Ende.
  type Eintrag = { art: "nachricht"; n: Nachricht } | { art: "ereignis"; e: Ereignis };
  const eintraege = useMemo<Eintrag[]>(() => {
    const gespeicherte = alle.filter((n) => !("stand" in n));
    const unterwegs = alle.filter((n) => "stand" in n);
    const liste: Eintrag[] = [
      ...gespeicherte.map((n) => ({ art: "nachricht" as const, n })),
      ...ereignisse.map((e) => ({ art: "ereignis" as const, e })),
    ];
    const zeit = (x: Eintrag) => (x.art === "nachricht" ? x.n.erstellt_am : x.e.zeit);
    liste.sort((a, b) => zeit(a).localeCompare(zeit(b)));
    return [...liste, ...unterwegs.map((n) => ({ art: "nachricht" as const, n }))];
  }, [alle, ereignisse]);

  const letzte = alle.at(-1);
  const letzterEintrag = eintraege.at(-1);
  const letzteId = letzterEintrag ? (letzterEintrag.art === "nachricht" ? letzterEintrag.n.id : letzterEintrag.e.id) : "";
  const neueDa = !amEnde && alle.length > gesehen;

  // „Gelesen“ unter meiner letzten gespeicherten Nachricht, sobald die andere Person sie gesehen hat.
  const meineLetzte = [...gespeichert.values()]
    .filter((n) => n.absender_id === ich)
    .reduce<Nachricht | null>((neueste, n) => (!neueste || spaeter(n.erstellt_am, neueste.erstellt_am) ? n : neueste), null);
  const gelesenId = meineLetzte && gelesenBis && spaeter(gelesenBis, meineLetzte.erstellt_am) ? meineLetzte.id : null;

  // Neue Nachricht: ins Bild rollen – außer ich habe nach oben gescrollt (dann „Neue Nachricht ↓“).
  // Meine eigene rollt immer ins Bild.
  useLayoutEffect(() => {
    const el = liste.current;
    if (!el) return;
    if (amEnde || letzte?.absender_id === ich) el.scrollTop = el.scrollHeight;
    // Nur bei einem neuen letzten Eintrag, nicht bei jedem Scrollen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [letzteId]);

  // „Gelesen“ kommt dazu: mitrollen, damit es nicht abgeschnitten ist – nur, wenn ich unten bin.
  useLayoutEffect(() => {
    const el = liste.current;
    if (el && gelesenId && amEnde) el.scrollTop = el.scrollHeight;
    // Nur, wenn „Gelesen“ dazukommt oder wandert.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gelesenId]);

  function beimScrollen() {
    const el = liste.current;
    if (!el) return;
    const ende = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
    setAmEnde(ende);
    if (ende) setGesehen(alle.length);
  }

  function nachUnten() {
    const el = liste.current;
    if (el) el.scrollTo({ top: el.scrollHeight });
  }

  async function senden(nachricht: Eigene) {
    setEigene((vorher) => [...vorher.filter((e) => e.id !== nachricht.id), { ...nachricht, stand: "sendet" }]);
    let ergebnis: Awaited<ReturnType<typeof nachrichtSenden>>;
    try {
      ergebnis = await nachrichtSenden(buchungId, nachricht.id, nachricht.text);
    } catch {
      ergebnis = { fehler: "allgemein" };
    }
    if ("nachricht" in ergebnis) {
      aufnehmen([ergebnis.nachricht]);
      return;
    }
    setEigene((vorher) => vorher.map((e) => (e.id === nachricht.id ? { ...e, stand: "fehler" } : e)));
    if (ergebnis.fehler === "abgemeldet") setFehler("Du bist nicht mehr angemeldet. Lade die Seite bitte neu.");
    else if (ergebnis.fehler === "zu_lang") setFehler(MELDUNG_ZU_LANG);
  }

  function absenden(event?: FormEvent) {
    event?.preventDefault();
    const pruefung = pruefeText(text);
    if (pruefung === "leer") {
      setFehler(null);
      setText("");
      return;
    }
    if (pruefung === "zu_lang") {
      setFehler(MELDUNG_ZU_LANG);
      feld.current?.focus();
      return;
    }
    setFehler(null);
    const neu: Eigene = {
      id: crypto.randomUUID(),
      absender_id: ich,
      text: text.trim(),
      erstellt_am: new Date().toISOString(),
      stand: "sendet",
    };
    setText("");
    setAmEnde(true);
    senden(neu);
  }

  // Enter sendet, Umschalt+Enter macht eine neue Zeile.
  function beiTaste(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      absenden();
    }
  }

  const zuLang = text.trim().length > 1000;

  return (
    <section
      ref={karte}
      aria-labelledby="chat-titel"
      className="flex flex-col rounded-karte border border-rand bg-weiss p-4 shadow-karte lg:rounded-[24px] lg:p-7"
    >
      <div className="flex items-center gap-4 border-b border-linie pb-4">
        <span aria-hidden="true" className="relative shrink-0">
          <span className="flex size-11 items-center justify-center rounded-full bg-hell text-base font-semibold text-gruen lg:size-12">
            {initialenAus(andere.anzeigename)}
          </span>
          {live.online && (
            <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-weiss bg-gruen" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="chat-titel" className="text-[20px] leading-tight font-semibold text-schrift lg:text-[25px]">
            {andere.anzeigename}
            {live.online && <span className="ml-2 align-middle text-klein font-normal text-grau">online</span>}
          </h2>
          <p className="text-klein break-words text-grau lg:text-[17px]">{untertitel}</p>
        </div>
        <button
          type="button"
          onClick={() => setzeTonAus(!tonAus)}
          aria-label="Ton aus"
          aria-pressed={tonAus}
          title={tonAus ? "Ton ist aus – tippen zum Einschalten" : "Ton aus"}
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-grau hover:bg-hell hover:text-gruen"
        >
          {tonAus ? <VolumeX aria-hidden="true" className="size-5" /> : <Volume2 aria-hidden="true" className="size-5" />}
        </button>
      </div>

      <div className="relative">
        <ol
          ref={liste}
          onScroll={beimScrollen}
          aria-label="Nachrichten"
          aria-live="polite"
          tabIndex={0}
          className="flex h-[max(220px,calc(100dvh-250px))] flex-col gap-4 overflow-y-auto py-4 lg:h-[380px] lg:py-5"
        >
          {eintraege.length === 0 && <li className="my-auto text-center text-text text-grau">{leerText}</li>}
          {eintraege.map((eintrag) => {
            if (eintrag.art === "ereignis") {
              return (
                <li key={eintrag.e.id} className="self-center px-2 text-center text-klein text-grau">
                  <span className="rounded-pille bg-beige px-3 py-1">{eintrag.e.text}</span>{" "}
                  <time dateTime={eintrag.e.zeit} className="whitespace-nowrap">
                    {uhrzeit(eintrag.e.zeit)}
                  </time>
                </li>
              );
            }
            const n = eintrag.n;
            const meine = n.absender_id === ich;
            const stand = "stand" in n ? (n as Eigene).stand : null;
            return (
              <li key={n.id} className={`flex max-w-[85%] flex-col lg:max-w-[75%] ${meine ? "self-end items-end" : "items-start"}`}>
                <p className="text-[13px] text-grau lg:text-klein">
                  {meine ? "Du" : andere.vorname} · <time dateTime={n.erstellt_am}>{uhrzeit(n.erstellt_am)}</time>
                </p>
                <p
                  className={`mt-1 rounded-[16px] px-4 py-3 text-text whitespace-pre-wrap break-words text-schrift ${
                    meine ? "bg-hell" : "bg-leihdirweiss"
                  } ${stand === "sendet" ? "opacity-60" : ""}`}
                >
                  {n.text}
                </p>
                {stand === "sendet" && <span className="sr-only">Wird gesendet</span>}
                {n.id === gelesenId && <p className="mt-1 text-[13px] text-grau lg:text-klein">Gelesen</p>}
                {stand === "fehler" && (
                  <button
                    type="button"
                    onClick={() => senden(n as Eigene)}
                    className="mt-1 min-h-11 text-klein font-semibold text-fehler underline"
                  >
                    Nicht gesendet. Noch einmal versuchen
                  </button>
                )}
              </li>
            );
          })}
        </ol>

        {neueDa && (
          <button
            type="button"
            onClick={nachUnten}
            className="absolute bottom-3 left-1/2 flex min-h-11 -translate-x-1/2 items-center gap-2 rounded-pille bg-gruen px-5 text-klein font-semibold text-weiss shadow-suche"
          >
            Neue Nachricht <ArrowDown aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>

      <p aria-live="polite" className="min-h-6 text-klein text-grau">
        {live.schreibt ? `${andere.vorname} schreibt …` : ""}
      </p>

      {abgesagt ? (
        <p className="rounded-hinweis bg-beige p-4 text-text text-schrift">
          Diese Anfrage ist abgesagt. Schreiben geht nicht mehr.
        </p>
      ) : (
        <form
          onSubmit={absenden}
          noValidate
          className="sticky bottom-0 -mx-4 border-t border-linie bg-weiss px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:mx-0 lg:border-t-0 lg:p-0"
        >
          {verbindung === "weg" && (
            <p role="status" className="mb-3 flex items-center gap-2 rounded-hinweis bg-beige px-3 py-2 text-klein text-schrift">
              <WifiOff aria-hidden="true" className="size-4 shrink-0 text-grau" />
              Verbindung unterbrochen. Neue Nachrichten kommen gleich wieder.
            </p>
          )}
          <div
            className="rounded-feld border border-rand bg-hintergrund px-3 pt-2 focus-within:border-gruen focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gruen"
          >
            <label htmlFor="nachricht" className="block text-[13px] font-medium text-grau lg:text-klein">
              Nachricht
            </label>
            <textarea
              id="nachricht"
              ref={feld}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                if (fehler) setFehler(null);
                if (event.target.value.trim()) live.tippe();
              }}
              onKeyDown={beiTaste}
              rows={2}
              aria-invalid={zuLang || undefined}
              aria-describedby={fehler || zuLang ? "nachricht-fehler" : undefined}
              className="block max-h-40 min-h-12 w-full resize-none bg-transparent pb-2 text-text text-schrift outline-none"
            />
          </div>
          {(fehler || zuLang) && (
            <p id="nachricht-fehler" role="alert" className="mt-2 text-klein font-medium text-fehler">
              {zuLang ? MELDUNG_ZU_LANG : fehler}
            </p>
          )}
          <button
            type="submit"
            className={
              unten
                ? "mt-3 flex min-h-[var(--hoehe-knopf)] w-full items-center justify-center rounded-pille border border-gruen bg-weiss px-8 text-text font-semibold text-gruen hover:bg-hell lg:mt-5"
                : "knopf mt-3 w-full lg:mt-5"
            }
          >
            Nachricht senden
          </button>
        </form>
      )}
      {unten && <div className="mt-3 lg:mt-4">{unten}</div>}
    </section>
  );
}
