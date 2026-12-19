"use client";

// Kurzer, leiser Ton bei neuer Nachricht (INN-47) – ohne Audiodatei, der Browser erzeugt ihn selbst.
// Browser spielen Ton erst, nachdem die Person einmal auf die Seite getippt hat; darum wird der
// Ton beim ersten Tipp vorbereitet.

const SCHLUESSEL = "leihdir-ton-aus";
export const TON_GEAENDERT = "leihdir:ton";

let klang: AudioContext | null = null;

export function istTonAus(): boolean {
  try {
    return window.localStorage.getItem(SCHLUESSEL) === "1";
  } catch {
    return false;
  }
}

export function setzeTonAus(aus: boolean) {
  try {
    if (aus) window.localStorage.setItem(SCHLUESSEL, "1");
    else window.localStorage.removeItem(SCHLUESSEL);
  } catch {
    // Speichern nicht möglich (z. B. privates Fenster): gilt dann nur bis zum Neuladen.
  }
  window.dispatchEvent(new Event(TON_GEAENDERT));
}

export function tonVorbereiten() {
  try {
    if (!klang) klang = new AudioContext();
    if (klang.state === "suspended") void klang.resume();
  } catch {
    klang = null;
  }
}

export function tonSpielen() {
  if (istTonAus() || !klang || klang.state !== "running") return;
  const jetzt = klang.currentTime;
  const ton = klang.createOscillator();
  const lautstaerke = klang.createGain();
  ton.type = "sine";
  ton.frequency.setValueAtTime(880, jetzt);
  lautstaerke.gain.setValueAtTime(0.0001, jetzt);
  lautstaerke.gain.exponentialRampToValueAtTime(0.06, jetzt + 0.02);
  lautstaerke.gain.exponentialRampToValueAtTime(0.0001, jetzt + 0.25);
  ton.connect(lautstaerke).connect(klang.destination);
  ton.start(jetzt);
  ton.stop(jetzt + 0.3);
}
