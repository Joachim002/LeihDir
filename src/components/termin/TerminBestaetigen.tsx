"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { terminBestaetigen } from "@/lib/termin-aktionen";

// „Termin bestätigen“ unter den Nachrichten (INN-46, Figma „V3 · 08b“), nur für die leihende Person.
// Am Handy steht die Karte oben außer Sicht; darum dort eine kurze Zeile mit dem Vorschlag.
export default function TerminBestaetigen({ buchungId, kurz }: { buchungId: string; kurz: string }) {
  const router = useRouter();
  const [meldung, setMeldung] = useState<string | null>(null);
  const [laeuft, starten] = useTransition();

  function bestaetigen() {
    setMeldung(null);
    starten(async () => {
      const ergebnis = await terminBestaetigen(buchungId).catch(() => null);
      if (!ergebnis?.ok) setMeldung(ergebnis?.meldung ?? "Das hat nicht geklappt. Versuch es bitte gleich noch einmal.");
      // In jedem Fall den aktuellen Stand aus der Datenbank zeigen.
      router.refresh();
    });
  }

  return (
    <div>
      <p className="mb-3 rounded-hinweis bg-hell px-3 py-2 text-klein text-schrift lg:hidden">{kurz}</p>
      {meldung && (
        <p role="alert" className="mb-3 text-text font-medium text-fehler">
          {meldung}
        </p>
      )}
      <button type="button" onClick={bestaetigen} disabled={laeuft} className="knopf w-full disabled:opacity-60">
        {laeuft ? "Wird bestätigt …" : "Termin bestätigen"}
      </button>
    </div>
  );
}
