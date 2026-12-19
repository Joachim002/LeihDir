"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { anmelden, type AnmeldeStand } from "@/lib/konto-aktionen";
import { FormularFehler, KontoFeld } from "@/components/konto/KontoFeld";

const START: AnmeldeStand = { fehler: {}, email: "" };

const KNOPF =
  "mt-5 flex min-h-knopf w-full cursor-pointer items-center justify-center rounded-pille px-8 text-text font-semibold lg:mt-10 lg:text-gross";

export default function AnmeldeFormular({ weiter }: { weiter: string }) {
  const [stand, aktion, laeuft] = useActionState(anmelden, START);
  const [email, setEmail] = useState("");
  const [passwort, setPasswort] = useState("");
  // Wie in den Zustands-Frames: Der Knopf wird erst mit beiden Feldern grün.
  const vollstaendig = email.trim() !== "" && passwort !== "";

  return (
    <>
      <form action={aktion} noValidate aria-label="Anmelden" className="mt-6 lg:mt-[45px]">
        <input type="hidden" name="weiter" value={weiter} />
        <div className="flex flex-col gap-3 lg:gap-[17px]">
          <KontoFeld
            id="anmelden-email"
            name="email"
            label="E-Mail-Adresse"
            type="email"
            autoComplete="email"
            value={email}
            fehler={stand.fehler.email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <KontoFeld
            id="anmelden-passwort"
            name="passwort"
            label="Passwort"
            type="password"
            autoComplete="current-password"
            value={passwort}
            fehler={stand.fehler.passwort}
            onChange={(event) => setPasswort(event.target.value)}
          />
        </div>

        <FormularFehler text={stand.fehler.formular} />

        <button
          type="submit"
          disabled={laeuft}
          className={`${KNOPF} ${vollstaendig ? "bg-gruen text-weiss" : "bg-band text-grau"}`}
        >
          {laeuft ? "Einen Moment …" : "Anmelden"}
        </button>
      </form>

      <ul className="mt-4 flex flex-col lg:mt-7 lg:gap-2">
        <li>
          <Link
            href="/registrieren"
            className="flex min-h-11 items-center text-text font-semibold text-gruen hover:underline lg:text-[19px]"
          >
            Noch kein Konto? Registrieren
          </Link>
        </li>
        <li>
          <Link
            href="/geraete"
            className="flex min-h-11 items-center text-text font-semibold text-gruen hover:underline lg:text-[19px]"
          >
            Ohne Anmeldung stöbern
          </Link>
        </li>
        <li className="lg:mt-3">
          <Link href="/sicherheit" className="flex min-h-11 items-center text-text font-semibold text-gruen hover:underline">
            Datenschutz &amp; Sicherheit<span aria-hidden="true">&nbsp;→</span>
          </Link>
        </li>
      </ul>
    </>
  );
}
