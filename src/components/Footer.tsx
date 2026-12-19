import Image from "next/image";
import Link from "next/link";
import { fussnavigation } from "@/lib/navigation";
import KontoFussLink from "@/components/konto/KontoFussLink";

const FUSS_LINK = "flex min-h-11 items-center text-gross font-semibold hover:underline";

export default function Footer() {
  return (
    <footer className="auf-dunkel bg-dunkelgruen text-weiss">
      <div className="rahmen pt-10 pb-8 lg:pt-8">
        <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[1.45fr_1.1fr_1.15fr_1fr] lg:gap-6">
          <div>
            <Link
              href="/"
              className="inline-flex rounded-hinweis bg-weiss px-2.5 py-2"
            >
              <Image
                src="/leihdir-logo.svg"
                alt="LeihDir – zur Startseite"
                width={196}
                height={56}
                className="h-12 w-auto lg:h-14"
              />
            </Link>
            <p className="mt-6 text-text">Weniger besitzen. Mehr erleben.</p>
          </div>

          {fussnavigation.map((spalte) => (
            <div key={spalte.titel}>
              <h2 className="text-gross font-semibold">{spalte.titel}</h2>
              <ul className="mt-2">
                {spalte.links.map((link) => (
                  <li key={link.href}>
                    {link.konto ? (
                      <KontoFussLink className={FUSS_LINK} />
                    ) : (
                      <Link href={link.href} className={FUSS_LINK}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-8 border-t border-weiss/30 pt-6 text-klein">
          © {new Date().getFullYear()} LeihDir · Lokal. Einfach. Nachhaltig.
        </p>
      </div>
    </footer>
  );
}
