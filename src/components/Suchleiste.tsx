import Form from "next/form";
import { MapPin, Search } from "lucide-react";

type Props = {
  begriff?: string;
  className?: string;
};

// Suchleiste der ganzen App: führt immer auf „Alle Geräte“ (/geraete?suche=…).
export default function Suchleiste({ begriff = "", className = "" }: Props) {
  return (
    <Form
      action="/geraete"
      role="search"
      className={`flex flex-col gap-3 rounded-karte border border-rand bg-weiss p-4 shadow-suche lg:h-[84px] lg:flex-row lg:items-center lg:gap-0 lg:rounded-[24px] lg:py-0 lg:pr-[14px] lg:pl-6 ${className}`}
    >
      <div className="flex flex-1 items-center gap-3 lg:gap-4">
        <Search className="h-6 w-6 shrink-0 text-schrift lg:h-7 lg:w-7" aria-hidden="true" />
        <div className="flex min-w-0 flex-1 flex-col">
          <label
            htmlFor="suche"
            className="text-text font-semibold text-schrift lg:text-[20px] lg:leading-tight"
          >
            Was möchtest du ausleihen?
          </label>
          <input
            id="suche"
            name="suche"
            type="search"
            defaultValue={begriff}
            placeholder="Bohrmaschine, Kamera, SUP …"
            autoComplete="off"
            enterKeyHint="search"
            className="min-h-11 w-full min-w-0 rounded-feld bg-transparent text-text text-schrift placeholder:text-grau lg:min-h-0 lg:text-[20px]"
          />
        </div>
      </div>

      <div className="hidden h-[52px] w-px bg-linie lg:block" aria-hidden="true" />
      <p className="hidden w-[212px] items-center gap-3 pl-7 text-[21px] font-medium text-schrift lg:flex xl:w-[250px]">
        <MapPin className="h-6 w-6 text-gruen" aria-hidden="true" />
        Wien
      </p>

      <button type="submit" className="knopf w-full lg:h-[60px] lg:w-[212px] lg:text-[20px]">
        Suchen
      </button>
    </Form>
  );
}
