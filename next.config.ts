import type { NextConfig } from "next";

// Sicherheitsregeln für den Browser (INN-51). Ohne Nonce, damit alle Seiten bleiben, wie sie sind.
const istEntwicklung = process.env.NODE_ENV === "development";
const istVorschau = process.env.VERCEL_ENV === "preview";
const istVercel = Boolean(process.env.VERCEL);

// Verbindungen: eigene Adresse und – falls beim Bauen gesetzt – Supabase als https:// und wss://.
function supabaseQuellen(): string[] {
  const adresse = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!adresse) return [];
  try {
    const host = new URL(adresse).host;
    return [`https://${host}`, `wss://${host}`];
  } catch {
    return [];
  }
}

// Nur in der Vorschau von Vercel: die Toolbar (vercel.live) darf laden. Live nicht.
const toolbar = istVorschau
  ? {
      script: ["https://vercel.live"],
      style: ["https://vercel.live"],
      img: ["https://vercel.live", "https://vercel.com"],
      font: ["https://vercel.live", "https://assets.vercel.com"],
      connect: ["https://vercel.live", "wss://ws-us3.pusher.com"],
      frame: ["https://vercel.live"],
    }
  : { script: [], style: [], img: [], font: [], connect: [], frame: [] };

const regeln = [
  "default-src 'self'",
  ["script-src 'self' 'unsafe-inline'", istEntwicklung ? "'unsafe-eval'" : "", ...toolbar.script]
    .filter(Boolean)
    .join(" "),
  ["style-src 'self' 'unsafe-inline'", ...toolbar.style].join(" "),
  ["img-src 'self' blob: data:", ...toolbar.img].join(" "),
  ["font-src 'self'", ...toolbar.font].join(" "),
  ["connect-src 'self'", ...supabaseQuellen(), ...toolbar.connect].join(" "),
  toolbar.frame.length ? `frame-src ${toolbar.frame.join(" ")}` : "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Nur auf Vercel (dort immer https), damit die App lokal über http weiter läuft.
  istVercel ? "upgrade-insecure-requests" : "",
]
  .filter(Boolean)
  .join("; ");

const nextConfig: NextConfig = {
  // Das „N“-Symbol unten links im Entwicklungsmodus ausblenden – es verdeckt am Handy Inhalte.
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: regeln },
          // Einbetten in fremde Seiten verbieten (auch für ältere Browser).
          { key: "X-Frame-Options", value: "DENY" },
          // Fremde Seiten bekommen nur die Domain, nicht die volle Adresse.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Kamera, Mikrofon und Standort sperren.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

export default nextConfig;
