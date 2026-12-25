import type { Metadata } from "next";
import { Hanken_Grotesk, Shantell_Sans } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const shantell = Shantell_Sans({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-shantell" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-hanken" });

export const metadata: Metadata = {
  title: `${site.name}, ${site.role}`,
  description: `${site.name} explains her systems on a whiteboard that draws itself as you scroll.`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${shantell.variable} ${hanken.variable}`}>
      <body>{children}</body>
    </html>
  );
}
