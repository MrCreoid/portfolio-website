import type { Metadata, Viewport } from "next";
import { SITE_TITLE } from "@/lib/data";
import { Archivo, IBM_Plex_Mono, Unbounded } from "next/font/google";
import "./globals.css";
import { MarkDefs } from "@/components/fx/marks";

/* The type system is two voices: a heavy grotesque for display and body, and
   a mono for every label, number and piece of metadata. Nothing else. The
   editorial register is a step in size, measure and colour inside the
   grotesque — not a third family. A serif here would read as decoration in a
   system whose whole argument is technical documentation. */

/* Variable, and with the width axis included: the section titles open from a
   condensed 62 to 100 as they rise, and stretch past it under the pointer.
   No `weight` here on purpose — asking for static weights loads the static
   family, and `axes` is only available on the variable one. Italic comes
   along because the editorial voice leans on <em> and a synthesised oblique
   on a condensed grotesque shears the counters. */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
  display: "swap",
});


/* The name's face: Unbounded at its heaviest, very wide, set once across
   the stage. Only the name and its echoes (the corner mark, the 404) use it. */
const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["800", "900"],
  display: "swap",
});

/* IBM Plex Mono carries every label, coordinate, folio and annotation — the
   technical-documentation register the whole system is pinned to. */
const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* Where the site actually lives, so the crawler is handed absolute URLs for
   the share card. The workflow sets this alongside NEXT_PUBLIC_BASE_PATH;
   locally it falls back to the Pages URL, which is still a real address. */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://mrcreoid.github.io/portfolio-website";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const DESCRIPTION =
  "Pratyush Garg, B.Tech CS student at the Faculty of Technology, DU. I build things for the web, mostly late at night.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: DESCRIPTION,
  icons: {
    icon: [
      { url: `${BASE}/favicon.svg`, type: "image/svg+xml" },
      { url: `${BASE}/favicon.ico`, sizes: "any" },
    ],
    apple: `${BASE}/apple-touch-icon.png`,
  },
  openGraph: {
    type: "website",
    siteName: "Pratyush Garg — The Archive",
    title: SITE_TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    images: [
      {
        url: `${BASE}/og.png`,
        width: 1200,
        height: 630,
        alt: "Pratyush Garg — The Archive, Portfolio 2026",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: DESCRIPTION,
    images: [`${BASE}/og.png`],
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${plexMono.variable} ${unbounded.variable}`}
    >
      <body>
        {/* the line-drawn marks, defined once for the whole document */}
        <MarkDefs />
        {children}
      </body>
    </html>
  );
}
