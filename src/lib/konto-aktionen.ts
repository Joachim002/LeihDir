"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  MELDUNGEN,
  anzeigenameAus,
  pruefeAnmeldung,
  pruefeRegistrierung,
  sicheresZiel,
  type AnmeldeFehler,
  type RegistrierFehler,
} from "@/lib/konto";

export type AnmeldeStand = { fehler: AnmeldeFehler; email: string };
export type RegistrierStand = {
  fehler: RegistrierFehler;
  werte: { name: string; email: string; stiege: string };
};

function text(daten: FormData, feld: string) {
  const wert = daten.get(feld);
  return typeof wert === "string" ? wert : "";
}

// Anmelden mit E-Mail und Passwort (INN-42).
export async function anmelden(_vorher: AnmeldeStand, daten: FormData): Promise<AnmeldeStand> {
  const email = text(daten, "email").trim();
  const passwort = text(daten, "passwort");
  const ziel = sicheresZiel(daten.get("weiter"));

  const fehler = pruefeAnmeldung(email, passwort);
  if (Object.keys(fehler).length > 0) return { fehler, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: passwort });

  if (error) {
    if (error.code === "over_request_rate_limit" || error.status === 429) {
      return { fehler: { formular: MELDUNGEN.zuOft }, email };
    }
    // Falsches Passwort und unbekannte E-Mail bekommen bewusst denselben Satz.
    if (error.code === "invalid_credentials" || error.status === 400) {
      return { fehler: { formular: MELDUNGEN.anmeldungFalsch }, email };
    }
    return { fehler: { formular: MELDUNGEN.allgemein }, email };
  }

  redirect(ziel);
}

// Konto anlegen: Anzeigename wird hier aus dem Namen gebildet, der volle Name wird nicht gespeichert.
export async function registrieren(_vorher: RegistrierStand, daten: FormData): Promise<RegistrierStand> {
  const werte = {
    name: text(daten, "name"),
    email: text(daten, "email").trim(),
    stiege: text(daten, "stiege"),
  };
  const passwort = text(daten, "passwort");

  const fehler = pruefeRegistrierung({ ...werte, passwort });
  if (Object.keys(fehler).length > 0) return { fehler, werte };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: werte.email,
    password: passwort,
    options: { data: { anzeigename: anzeigenameAus(werte.name), stiege: werte.stiege } },
  });

  if (error) {
    switch (error.code) {
      case "user_already_exists":
      case "email_exists":
        return { fehler: { email: MELDUNGEN.emailVergeben }, werte };
      case "weak_password":
        return { fehler: { passwort: MELDUNGEN.passwortKurz }, werte };
      case "email_address_invalid":
        return { fehler: { email: MELDUNGEN.emailUngueltig }, werte };
      case "over_request_rate_limit":
      case "over_email_send_rate_limit":
        return { fehler: { formular: MELDUNGEN.zuOft }, werte };
      default:
        return { fehler: { formular: MELDUNGEN.allgemein }, werte };
    }
  }

  // Ohne Sitzung wäre „Confirm email“ noch an – dann ist das Konto nicht nutzbar.
  if (!data.session) {
    return { fehler: { formular: MELDUNGEN.allgemein }, werte };
  }

  redirect("/profil");
}

export async function abmelden() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
