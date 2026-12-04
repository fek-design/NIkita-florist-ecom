import type { Metadata } from "next";
import { siteUrl } from "@/env";
import localFont from "next/font/local";
import "./globals.css";

// Brand fonts, self-hosted subsets from ref/brand/fonts (no requests to
// Google; P7 and GDPR). Both are variable fonts limited to weights 400–700.
const ancizarSerif = localFont({
  src: "./fonts/ancizar-serif.woff2",
  weight: "400 700",
  variable: "--font-ancizar-serif",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Nikita Nielsen",
  description: "Blomster til enhver anledning, leveret i Holbæk og omegn.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="da" className={`${ancizarSerif.variable} ${inter.variable}`}>
      {/* The shop's header and footer live in (shop)/layout.tsx; the back
          office under /vaerksted has its own (change owner-back-office). */}
      <body>{children}</body>
    </html>
  );
}
