"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Anmeldung =
  | { stand: "laedt" }
  | { stand: "gast" }
  | { stand: "angemeldet"; anzeigename: string; id: string };

// Anmeldestatus im Browser lesen – so bleiben die Seiten aus Slice 1 statisch und schnell.
// Wird bei jedem Seitenwechsel neu gelesen (z. B. nach Anmelden oder Abmelden).
export function useAnmeldung(): Anmeldung {
  const pathname = usePathname();
  const [anmeldung, setAnmeldung] = useState<Anmeldung>({ stand: "laedt" });

  useEffect(() => {
    const supabase = createClient();
    let aktiv = true;

    async function lesen() {
      const { data } = await supabase.auth.getClaims();
      if (!aktiv) return;
      const claims = data?.claims;
      if (!claims) {
        setAnmeldung({ stand: "gast" });
        return;
      }
      const metadaten = claims.user_metadata as { anzeigename?: unknown } | undefined;
      const anzeigename = typeof metadaten?.anzeigename === "string" ? metadaten.anzeigename : "Mein Konto";
      setAnmeldung({ stand: "angemeldet", anzeigename, id: String(claims.sub ?? "") });
    }

    lesen();
    const { data } = supabase.auth.onAuthStateChange(() => {
      // Nicht direkt im Callback auf Supabase warten (sonst blockiert es) – kurz danach lesen.
      setTimeout(lesen, 0);
    });

    return () => {
      aktiv = false;
      data.subscription.unsubscribe();
    };
  }, [pathname]);

  return anmeldung;
}
