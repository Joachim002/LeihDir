// Schrittleiste „1 Produkt · 2 Zeitraum · 3 Anfrage · 4 Abholung“ (INN-44, Figma „V3 · 05a–07“).
// Der aktuelle Schritt ist grün. Am Handy einzeilig: nur Zahlen, beim aktuellen Schritt auch das Wort.

const SCHRITTE = ["Produkt", "Zeitraum", "Anfrage", "Abholung"] as const;

export default function Schrittleiste({ aktuell }: { aktuell: 1 | 2 | 3 | 4 }) {
  return (
    <nav aria-label="Schritte der Ausleihe" className="rounded-[14px] bg-beige p-1.5 lg:rounded-[16px] lg:p-[9px]">
      <ol className="flex gap-1 lg:grid lg:grid-cols-4 lg:gap-[38px]">
        {SCHRITTE.map((name, index) => {
          const nummer = index + 1;
          const istAktuell = nummer === aktuell;
          return (
            <li
              key={name}
              aria-current={istAktuell ? "step" : undefined}
              className={`flex min-h-11 items-center rounded-[10px] px-3 text-text font-semibold lg:px-4 lg:text-[19px] ${
                istAktuell ? "flex-1 bg-gruen text-weiss" : "min-w-11 justify-center text-gruen lg:justify-start"
              }`}
            >
              <span>{nummer}</span>
              <span className={istAktuell ? "ml-2" : "sr-only lg:not-sr-only lg:ml-2"}>{name}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
