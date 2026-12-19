import Link from "next/link";

// Hinweis, wenn die Geräte nicht aus der Datenbank kommen (INN-43).
export default function LadeFehler({ className = "" }: { className?: string }) {
  return (
    <p role="alert" className={`rounded-hinweis bg-hell p-4 text-text text-schrift lg:p-6 lg:text-[20px] ${className}`}>
      Die Geräte lassen sich gerade nicht laden. Versuch es gleich noch einmal.
    </p>
  );
}

// Ganze Seite mit dem Hinweis: Geräteseite und Anfrage, wenn die Datenbank nicht erreichbar ist.
export function FehlerSeite() {
  return (
    <div className="rahmen pt-6 pb-12 lg:pt-8 lg:pb-[50px]">
      <Link
        href="/geraete"
        className="inline-flex min-h-11 items-center gap-2 text-text font-semibold text-gruen hover:underline lg:text-[19px]"
      >
        <span aria-hidden="true">‹</span> Alle Geräte
      </Link>
      <h1 className="mt-2 text-titel font-bold tracking-[-0.02em] text-dunkelgruen lg:mt-4 lg:text-[46px] lg:leading-tight">
        Gerät
      </h1>
      <LadeFehler className="mt-6 lg:mt-8" />
    </div>
  );
}
