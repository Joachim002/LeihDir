"use client";

import { useActionState } from "react";
import { anfrageSenden, type SendeStand } from "@/lib/buchung-aktionen";

const START: SendeStand = { fehler: null };

// Knopf „Anfrage senden“ (INN-44, Figma „V3 · 06“). Keine Eingabefelder: Name und E-Mail kommen aus dem Konto.
export default function AnfrageSenden({ adresse, von, bis }: { adresse: string; von: string; bis: string }) {
  const [stand, senden, laeuft] = useActionState(anfrageSenden, START);

  return (
    <form action={senden} aria-label="Anfrage senden" className="mt-6 lg:mt-7">
      <input type="hidden" name="adresse" value={adresse} />
      <input type="hidden" name="von" value={von} />
      <input type="hidden" name="bis" value={bis} />
      <button
        type="submit"
        disabled={laeuft}
        className="knopf w-full cursor-pointer disabled:cursor-wait disabled:opacity-70"
      >
        {laeuft ? "Anfrage wird gesendet …" : "Anfrage senden"}
      </button>
      {stand.fehler && (
        <p role="alert" className="mt-3 text-klein text-fehler">
          {stand.fehler}
        </p>
      )}
      <p className="mt-3 text-klein text-grau lg:mt-5">Deine Anfrage wird erst nach Bestätigung verbindlich.</p>
    </form>
  );
}
