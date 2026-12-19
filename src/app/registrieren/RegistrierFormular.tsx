"use client";

import Link from "next/link";
import { startTransition, useActionState, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { registrieren, type RegistrierStand } from "@/lib/konto-aktionen";
import { STIEGEN } from "@/lib/konto";
import { FeldMeldung, FeldRahmen, FormularFehler, KontoFeld } from "@/components/konto/KontoFeld";

const START: RegistrierStand = { fehler: {}, werte: { name: "", email: "", stiege: "" } };

export default function RegistrierFormular() {
  const [stand, aktion, laeuft] = useActionState(registrieren, START);
  const { fehler } = stand;

  // Selbst absenden statt <form action>: So leert React das Formular nach einer Fehlermeldung nicht,
  // und alle Eingaben (auch die Stiege) bleiben stehen.
  function absenden(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const daten = new FormData(event.currentTarget);
    startTransition(() => aktion(daten));
  }

  return (
    <>
      <form onSubmit={absenden} noValidate aria-label="Konto anlegen" className="mt-6 lg:mt-[45px]">
        <div className="flex flex-col gap-3 lg:gap-[14px]">
          <KontoFeld
            id="registrieren-name"
            name="name"
            label="Name"
            autoComplete="name"
            placeholder="Vor- und Nachname"
            fehler={fehler.name}
          />
          <KontoFeld
            id="registrieren-email"
            name="email"
            label="E-Mail-Adresse"
            type="email"
            autoComplete="email"
            placeholder="name@beispiel.at"
            fehler={fehler.email}
          />
          <KontoFeld
            id="registrieren-passwort"
            name="passwort"
            label="Passwort"
            type="password"
            autoComplete="new-password"
            placeholder="Mindestens 8 Zeichen"
            fehler={fehler.passwort}
          />
          <div>
            <FeldRahmen fehler={Boolean(fehler.stiege)}>
              <label htmlFor="registrieren-stiege" className="block text-klein font-semibold text-grau">
                Stiege
              </label>
              <div className="relative">
                <select
                  id="registrieren-stiege"
                  name="stiege"
                  defaultValue=""
                  aria-invalid={fehler.stiege ? true : undefined}
                  aria-describedby={fehler.stiege ? "registrieren-stiege-fehler" : undefined}
                  className="mt-0.5 block min-h-8 w-full cursor-pointer appearance-none bg-transparent pr-8 text-gross text-schrift focus:outline-none lg:mt-2"
                >
                  <option value="" disabled>
                    Bitte wählen
                  </option>
                  {STIEGEN.map((stiege) => (
                    <option key={stiege} value={stiege}>
                      {stiege}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-0 size-5 -translate-y-1/2 text-grau"
                />
              </div>
            </FeldRahmen>
            <FeldMeldung id="registrieren-stiege" fehler={fehler.stiege} />
          </div>
        </div>

        <FormularFehler text={fehler.formular} />

        <button type="submit" disabled={laeuft} className="knopf mt-5 w-full cursor-pointer lg:mt-8 lg:text-gross">
          {laeuft ? "Einen Moment …" : "Konto anlegen"}
        </button>
        <p className="mt-3 text-klein text-grau">
          LeihDir ist ein Prototyp aus dem Innolab. Bitte registriere dich nur mit einem Testkonto: Impressum und
          Datenschutzerklärung folgen, bevor echte Nachbar*innen mitmachen.
        </p>
      </form>

      <ul className="mt-3 flex flex-col lg:mt-5 lg:gap-4">
        <li>
          <Link
            href="/anmelden"
            className="flex min-h-11 items-center text-text font-semibold text-gruen hover:underline lg:text-[19px]"
          >
            Bereits ein Konto? Anmelden
          </Link>
        </li>
        <li>
          <Link href="/sicherheit" className="flex min-h-11 items-center text-text font-semibold text-gruen hover:underline">
            Datenschutz &amp; Sicherheit<span aria-hidden="true">&nbsp;→</span>
          </Link>
        </li>
      </ul>
    </>
  );
}
