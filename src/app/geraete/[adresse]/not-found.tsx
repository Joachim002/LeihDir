import Link from "next/link";

// Adresse eines Geräts, das es nicht gibt (INN-16)
export default function GeraetNichtGefunden() {
  return (
    <div className="rahmen py-10 lg:py-16">
      <h1 className="text-titel font-bold text-dunkelgruen">Dieses Gerät gibt es nicht (mehr).</h1>
      <Link href="/geraete" className="knopf mt-8">
        Alle Geräte ansehen
      </Link>
    </div>
  );
}
