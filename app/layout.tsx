import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { FocusLoop } from "@/components/focus-loop";
import { MarkerInk } from "@/components/marker-ink";
import { site } from "@/content/site";
import "./globals.css";

/*
  Both typefaces are self-hosted, so the site needs no font service and builds offline.
  Shantell Sans is the marker hand, Hanken Grotesk the reading face. Both are under the
  SIL Open Font License 1.1. The licence texts sit next to the files in app/fonts.
*/
const shantell = localFont({
  // One variable file covers every weight from 300 to 800. The site uses 500 and 700.
  src: "./fonts/shantell-sans-latin-wght-normal.woff2",
  weight: "300 800",
  style: "normal",
  variable: "--font-shantell",
  display: "swap",
});

const hanken = localFont({
  src: [
    { path: "./fonts/hanken-grotesk-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/hanken-grotesk-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-hanken",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.role}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { title: `${site.name}, ${site.role}`, description: site.description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#fafaf7" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${shantell.variable} ${hanken.variable}`}>
      <body>
        <a
          href="#board"
          className="bg-sticky text-ink font-hand sr-only z-50 rounded-lg px-4 py-3 font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {site.ui.skip}
        </a>
        {/* The travelling dot and the focus loop are placed against this frame, so it must stay position: relative. */}
        <div className="relative">
          {children}
          <FocusLoop />
        </div>
        <MarkerInk />
      </body>
    </html>
  );
}
