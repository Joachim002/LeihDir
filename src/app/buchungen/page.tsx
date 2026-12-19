import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { zeitraumKurz } from "@/lib/anfrage";
import { anmeldenMitZiel, angemeldeteKennung } from "@/lib/anmeldung";
import { ladeMeineBuchungen } from "@/lib/buchungen";

export const metadata: Metadata = { title: "Meine Buchungen" };

// „Meine Buchungen“ (INN-45): vorerst eine einfache Liste – Gerät, Zeitraum, andere Person, „Zum Chat“.
export default async function BuchungenPage() {
  const ich = await angemeldeteKennung();
  if (!ich) redirect(anmeldenMitZiel("/buchungen"));

  const buchungen = await ladeMeineBuchungen();

  return (
    <div className="rahmen pt-6 pb-10 lg:pt-10 lg:pb-16">
      <h1 className="text-titel font-bold text-dunkelgruen">Meine Buchungen</h1>

      {buchungen === null ? (
        <p role="alert" className="mt-6 rounded-hinweis bg-hell p-4 text-text text-schrift">
          Deine Buchungen lassen sich gerade nicht laden. Versuch es gleich noch einmal.
        </p>
      ) : buchungen.length === 0 ? (
        <p className="mt-6 text-gross text-grau">
          Du hast noch keine Buchungen.{" "}
          <Link href="/geraete" className="inline-flex min-h-11 items-center font-semibold text-gruen hover:underline">
            Alle Geräte ansehen
          </Link>
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 lg:mt-8 lg:grid-cols-2">
          {buchungen.map((b) => {
            const ichLeihe = b.leiherId === ich;
            return (
              <li key={b.id}>
                <article className="flex h-full flex-col rounded-karte border border-rand bg-weiss p-5 shadow-karte">
                  <h2 className="text-[20px] leading-tight font-bold text-schrift lg:text-[24px]">
                    <Link href={`/buchungen/${b.id}`} className="hover:underline">
                      {b.geraetName}
                    </Link>
                  </h2>
                  <p className="mt-2 text-text text-schrift">{zeitraumKurz(b.von, b.bis)}</p>
                  <p className="text-text text-grau">
                    {ichLeihe ? `Du leihst von ${b.verleiherName}` : `${b.leiherName} leiht von dir`}
                  </p>
                  <Link href={`/buchungen/${b.id}/chat`} className="knopf mt-4 gap-2 self-start">
                    <MessageCircle aria-hidden="true" className="size-5" />
                    Zum Chat
                  </Link>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
