import type { Metadata, Viewport } from "next";
import { SITE_TITLE } from "@/lib/data";
import { Hind, League_Gothic, Rozha_One } from "next/font/google";
import "./globals.css";
import { MarkDefs } from "@/components/fx/marks";

/* Three faces, from the foot and the head of a film poster. Rozha One, a fat
   display serif from the Indian Type Foundry, sets the name and every title.
   Hind, from the same foundry, sets everything you read. League Gothic sets
   the billing block and nothing else. */
const rozha = Rozha_One({
  variable: "--font-rozha",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});
const hind = Hind({
  variable: "--font-hind",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
const leagueGothic = League_Gothic({
  variable: "--font-league",
  subsets: ["latin"],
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
      className={`${rozha.variable} ${hind.variable} ${leagueGothic.variable}`}
    >
      <body>
        {/* the line-drawn marks, defined once for the whole document */}
        <MarkDefs />
        {children}
      </body>
    </html>
  );
}
