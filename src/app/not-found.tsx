import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Seite nicht gefunden",
};

export default function NotFound() {
  return (
    <div className="rahmen py-10 lg:py-16">
      <h1 className="text-titel font-bold text-dunkelgruen">Diese Seite gibt es nicht.</h1>
      <Link href="/" className="knopf mt-8">
        Zur Startseite
      </Link>
    </div>
  );
}
