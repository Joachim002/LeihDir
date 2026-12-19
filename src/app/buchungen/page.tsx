import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { zeitraumKurz } from "@/lib/anfrage";
import { anmeldenMitZiel, angemeldeteKennung } from "@/lib/anmeldung";
import { binIchDran, istAbgesagt, ladeMeineBuchungen, statusInWorten, type Buchung } from "@/lib/buchungen";

export const metadata: Metadata = { title: "Meine Buchungen" };

function BuchungsZeile({ buchung, ich, erstes }: { buchung: Buchung; ich: string; erstes: boolean }) {
  const ichLeihe = buchung.leiherId === ich;
  const andere = ichLeihe
    ? [buchung.verleiherName, buchung.verleiherStiege]
    : [buchung.leiherName, buchung.leiherStiege];
  const dran = binIchDran(buchung, ich);
  const status = statusInWorten(buchung, ich);
  const farbe = dran
    ? "bg-gruen text-weiss"
    : buchung.status === "bestaetigt"
      ? "bg-hell text-gruen"
      : istAbgesagt(buchung.status)
        ? "bg-beige text-grau"
        : "bg-beige text-schrift";

  return (
    <li>
      <article className="relative flex items-center gap-3 rounded-karte border border-rand bg-weiss p-3 shadow-karte lg:gap-5 lg:p-4">
        <div className="relative aspect-[4/3] w-[84px] shrink-0 overflow-hidden rounded-[12px] lg:w-[120px]">
          <Image src={buchung.geraetFoto} alt="" fill sizes="(min-width: 1024px) 120px, 84px" priority={erstes} className="object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-text leading-tight font-semibold break-words text-schrift lg:text-[20px]">
            <Link href={`/buchungen/${buchung.id}`} className="after:absolute after:inset-0 after:rounded-karte hover:underline">
              {buchung.geraetName}
            </Link>
          </h3>
          <p className="mt-0.5 text-klein text-schrift">{zeitraumKurz(buchung.von, buchung.bis)}</p>
          <p className="text-klein text-grau">{andere.filter(Boolean).join(" · ")}</p>
          <p className={`mt-1.5 inline-block rounded-pille px-3 py-0.5 text-klein font-semibold ${farbe}`}>{status}</p>
        </div>
        <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-gruen" />
      </article>
    </li>
  );
}

// „Meine Buchungen“ (INN-46): zwei Abschnitte, je Buchung Foto, Gerät, Zeitraum, andere Person und Status.
export default async function BuchungenPage() {
  const ich = await angemeldeteKennung();
  if (!ich) redirect(anmeldenMitZiel("/buchungen"));

  const buchungen = await ladeMeineBuchungen();
  const anMich = buchungen?.filter((b) => b.verleiherId === ich) ?? [];
  const meine = buchungen?.filter((b) => b.leiherId === ich) ?? [];
  const abschnitte = [
    { id: "an-mich", titel: "Anfragen an mich", liste: anMich },
    { id: "meine", titel: "Meine Anfragen", liste: meine },
  ].filter((a) => a.liste.length > 0);

  return (
    <div className="rahmen pt-6 pb-10 lg:pt-10 lg:pb-16">
      <h1 className="text-titel font-bold text-dunkelgruen">Meine Buchungen</h1>

      {buchungen === null ? (
        <p role="alert" className="mt-6 rounded-hinweis bg-hell p-4 text-text text-schrift">
          Deine Buchungen lassen sich gerade nicht laden. Versuch es gleich noch einmal.
        </p>
      ) : abschnitte.length === 0 ? (
        <p className="mt-6 text-gross text-grau">
          Noch keine Buchungen.{" "}
          <Link href="/geraete" className="inline-flex min-h-11 items-center font-semibold text-gruen hover:underline">
            Geräte entdecken
          </Link>
        </p>
      ) : (
        <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-2 lg:items-start lg:gap-10">
          {abschnitte.map((abschnitt, index) => (
            <section key={abschnitt.id} aria-labelledby={`${abschnitt.id}-titel`}>
              <h2 id={`${abschnitt.id}-titel`} className="text-unterueberschrift font-bold text-schrift">
                {abschnitt.titel}
              </h2>
              <ul className="mt-3 grid gap-3 lg:mt-4 lg:gap-4">
                {abschnitt.liste.map((b, i) => (
                  <BuchungsZeile key={b.id} buchung={b} ich={ich} erstes={index === 0 && i === 0} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
