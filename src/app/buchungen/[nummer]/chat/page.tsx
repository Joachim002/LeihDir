import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import Chat, { type Ereignis } from "@/components/chat/Chat";
import TerminBestaetigen from "@/components/termin/TerminBestaetigen";
import TerminFormular from "@/components/termin/TerminFormular";
import TerminKarte from "@/components/termin/TerminKarte";
import Schrittleiste from "@/components/Schrittleiste";
import { anmeldenMitZiel, angemeldeteKennung } from "@/lib/anmeldung";
import { istAbgesagt, ladeBuchung, vorname } from "@/lib/buchungen";
import { alsNachricht, ANZAHL_LADEN, type Nachricht } from "@/lib/chat/nachrichten";
import { createClient } from "@/lib/supabase/server";
import { terminKurz } from "@/lib/termin";

export const metadata: Metadata = { title: "Übergabe vereinbaren" };

// Chat zu einer Buchung (INN-45, Figma „V3 · 08a“; Terminvorschlag INN-46, „V3 · 08b“ und „V3 · 10“). Nur die zwei Personen der Buchung sehen ihn;
// für alle anderen gibt es die Seite nicht (Row Level Security).
export default async function ChatPage({ params }: PageProps<"/buchungen/[nummer]/chat">) {
  const { nummer } = await params;
  const ich = await angemeldeteKennung();
  if (!ich) redirect(anmeldenMitZiel(`/buchungen/${nummer}/chat`));

  const buchung = await ladeBuchung(nummer);
  if (!buchung) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("nachrichten")
    .select("id, absender_id, text, erstellt_am")
    .eq("buchung_id", buchung.id)
    .order("erstellt_am", { ascending: false })
    .limit(ANZAHL_LADEN);
  if (error) console.error("Nachrichten konnten nicht geladen werden:", error);
  const anfang = (data ?? [])
    .map(alsNachricht)
    .filter((n): n is Nachricht => n !== null)
    .reverse();

  const ichLeihe = buchung.leiherId === ich;
  const andererId = ichLeihe ? buchung.verleiherId : buchung.leiherId;

  // Lesestand der anderen Person (INN-47), für „Gelesen“ unter meiner letzten Nachricht.
  const { data: lesestand, error: lesestandFehler } = await supabase
    .from("chat_lesestand")
    .select("gelesen_bis")
    .eq("buchung_id", buchung.id)
    .eq("person_id", andererId)
    .maybeSingle<{ gelesen_bis: string }>();
  if (lesestandFehler) console.error("Lesestand konnte nicht geladen werden:", lesestandFehler);
  const andererName = ichLeihe ? buchung.verleiherName : buchung.leiherName;
  const andererVorname = vorname(andererName);
  const geraet = buchung.geraetName;
  const leerText = ichLeihe
    ? `Noch keine Nachrichten. Schreib ${andererVorname}, wann du „${geraet}“ abholen möchtest.`
    : `Noch keine Nachrichten. Schreib ${andererVorname}, wann „${geraet}“ abgeholt werden kann.`;

  // Zeilen in der Mitte des Verlaufs aus den Zeitpunkten der Buchung (schreibt nur die Datenbank).
  const wer = (kennung: string, name: string) => (kennung === ich ? "Du hast" : `${vorname(name)} hat`);
  const ereignisse: Ereignis[] = [];
  if (buchung.vorgeschlagenAm && buchung.status !== "angefragt") {
    ereignisse.push({
      id: "vorgeschlagen",
      zeit: buchung.vorgeschlagenAm,
      text: `${wer(buchung.verleiherId, buchung.verleiherName)} einen Termin vorgeschlagen.`,
    });
  }
  if (buchung.bestaetigtAm) {
    ereignisse.push({
      id: "bestaetigt",
      zeit: buchung.bestaetigtAm,
      text: `${wer(buchung.leiherId, buchung.leiherName)} den Termin bestätigt.`,
    });
  }
  if (buchung.abgesagtAm) {
    ereignisse.push({
      id: "abgesagt",
      zeit: buchung.abgesagtAm,
      text: `${wer(buchung.verleiherId, buchung.verleiherName)} abgesagt.`,
    });
  }

  let unten: ReactNode = null;
  if (ichLeihe && buchung.status === "vorgeschlagen") {
    const kurz =
      buchung.abholung && buchung.rueckgabe
        ? `Vorschlag: ${terminKurz(buchung.abholung)} bis ${terminKurz(buchung.rueckgabe)} · ${buchung.treffpunkt ?? ""}`
        : "Vorschlag ansehen: oben auf der Seite";
    unten = <TerminBestaetigen buchungId={buchung.id} kurz={kurz} />;
  } else if (buchung.status === "bestaetigt") {
    unten = (
      <Link href={`/buchungen/${buchung.id}`} className="knopf w-full">
        Zur bestätigten Buchung
      </Link>
    );
  }

  return (
    <div className="rahmen pt-4 pb-10 lg:pt-[27px] lg:pb-[64px]">
      <Schrittleiste aktuell={4} />

      <Link
        href={`/buchungen/${buchung.id}`}
        className="mt-3 inline-flex min-h-11 items-center gap-1 text-klein font-semibold text-gruen hover:underline lg:mt-5 lg:text-[18px]"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        Buchungsstatus
      </Link>
      <h1 className="text-titel font-bold text-dunkelgruen">Übergabe vereinbaren</h1>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-[750fr_400fr] lg:items-start lg:gap-[37px]">
        <div className="order-2 lg:order-1">
          <Chat
            buchungId={buchung.id}
            ich={ich}
            andere={{ id: andererId, anzeigename: andererName, vorname: andererVorname }}
            andereGelesenBis={lesestand?.gelesen_bis ?? null}
            untertitel={`${geraet} · Anfrage`}
            leerText={leerText}
            abgesagt={istAbgesagt(buchung.status)}
            anfang={anfang}
            ereignisse={ereignisse}
            unten={unten}
            einrollen={ichLeihe || buchung.status !== "angefragt"}
          />
        </div>

        {/* Handy: über dem Chat; Desktop: rechts */}
        <div className="order-1 flex flex-col gap-4 lg:order-2 lg:gap-6">
          <TerminKarte buchung={buchung} ich={ich} />
          {!ichLeihe && (
            <TerminFormular
              buchungId={buchung.id}
              von={buchung.von}
              bis={buchung.bis}
              status={buchung.status}
              andererVorname={andererVorname}
              bisher={{
                abholung: buchung.abholung,
                rueckgabe: buchung.rueckgabe,
                treffpunkt: buchung.treffpunkt,
                hinweis: buchung.hinweis,
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
