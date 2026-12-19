import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { abmelden } from "@/lib/konto-aktionen";
import { initialenAus } from "@/lib/konto";

export const metadata: Metadata = { title: "Mein Profil" };

// Mein Profil (INN-42, Figma „Konto · Mein Profil“). Nur mit Anmeldung – sonst leitet schon der Proxy weiter.
export default async function ProfilSeite() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/anmelden?weiter=/profil");

  const { data: profil } = await supabase
    .from("profile")
    .select("anzeigename, stiege")
    .eq("id", claims.sub)
    .maybeSingle();

  const anzeigename = profil?.anzeigename ?? "";
  const email = typeof claims.email === "string" ? claims.email : "";

  return (
    <div className="rahmen pt-4 pb-10 lg:pt-[35px] lg:pb-[107px]">
      <Link
        href="/"
        className="inline-flex min-h-11 items-center gap-2 text-text font-semibold text-gruen hover:underline lg:text-[19px]"
      >
        <span aria-hidden="true">‹</span> Zur Startseite
      </Link>
      <h1 className="mt-1 text-titel font-semibold tracking-[-0.01em] text-dunkelgruen lg:mt-4 lg:text-[50px]">
        Mein Profil
      </h1>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-[812fr_472fr] lg:items-start lg:gap-9">
        <section
          aria-label="Persönliche Angaben"
          className="rounded-karte bg-weiss p-5 shadow-karte lg:rounded-[24px] lg:p-8 lg:pb-[50px]"
        >
          <div className="flex items-center gap-4 lg:gap-[26px]">
            <span
              aria-hidden="true"
              className="flex size-16 shrink-0 items-center justify-center rounded-full bg-hell text-[22px] font-semibold text-gruen lg:size-28 lg:text-[36px]"
            >
              {initialenAus(anzeigename)}
            </span>
            <div className="min-w-0">
              <p className="text-kartentitel font-semibold break-words text-dunkelgruen lg:text-[36px]">
                {anzeigename}
              </p>
              <p className="mt-1 text-text text-grau lg:mt-2 lg:text-[21px]">Angemeldet</p>
            </div>
          </div>

          <dl className="mt-6 border-t border-rand pt-6 lg:mt-[34px] lg:pt-9">
            <dt className="text-klein font-semibold text-grau lg:text-[18px]">E-Mail-Adresse</dt>
            <dd className="mt-1 text-[18px] font-semibold break-all text-dunkelgruen lg:mt-3 lg:text-[26px]">
              {email}
            </dd>
            <dt className="mt-5 text-klein font-semibold text-grau lg:mt-9 lg:text-[18px]">Stiege</dt>
            <dd className="mt-1 text-[18px] font-semibold text-dunkelgruen lg:mt-3 lg:text-[25px]">
              {profil?.stiege ?? "–"}
            </dd>
          </dl>

          <p className="mt-6 border-t border-rand pt-5 text-klein text-grau lg:mt-9 lg:pt-7 lg:text-[18px]">
            Andere Nachbar*innen sehen nur deinen Namen und deine Stiege, nie deine E-Mail-Adresse. Das Passwort wird
            nicht angezeigt.
          </p>
        </section>

        <section aria-labelledby="dein-konto" className="rounded-karte bg-weiss p-5 shadow-karte lg:rounded-[24px] lg:p-6 lg:pb-12">
          <h2 id="dein-konto" className="text-kartentitel font-semibold text-dunkelgruen">
            Dein Konto
          </h2>
          <p className="mt-2 text-text text-grau lg:mt-4 lg:text-gross">Du bist mit deinem LeihDir-Konto angemeldet.</p>
          <Link href="/geraete" className="knopf mt-5 w-full lg:mt-9 lg:text-gross">
            Weiter entdecken
          </Link>
          <form action={abmelden}>
            <button
              type="submit"
              className="mt-4 flex min-h-knopf w-full cursor-pointer items-center justify-center rounded-pille border border-gruen bg-weiss px-8 text-text font-semibold text-gruen lg:mt-6 lg:text-gross"
            >
              Abmelden
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
