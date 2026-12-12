import Link from "next/link";

// Platzhalter, bis „Gerät finden“ (INN-15) die Startseite baut.
export default function Home() {
  return (
    <div className="rahmen py-10 lg:py-16">
      <h1 className="text-titel font-bold text-dunkelgruen">
        Leihen statt kaufen – im eigenen Haus.
      </h1>
      <p className="mt-4 max-w-2xl text-text text-schrift">
        Hier findest du bald Geräte deiner Nachbar*innen zum Ausleihen.
      </p>
      <Link href="/geraete" className="knopf mt-8">
        Geräte entdecken
      </Link>
    </div>
  );
}
