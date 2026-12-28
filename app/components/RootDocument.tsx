import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { artistName, personJsonLd, siteName, siteUrl, type Locale } from "../lib/site";
import { professionalServiceJsonLd, studioId } from "../lib/schema";
import { JsonLd } from "./JsonLd";
import { Sparks } from "./Sparks";
import "../cursor.css";
import "../globals.css";

/** Body copy: Archivo (OFL), the family the title face is drawn from. */
const sans = localFont({ src: "../fonts/Archivo.woff2", weight: "100 900", variable: "--font-sans", display: "swap", adjustFontFallback: "Arial" });
const pixel = localFont({
  src: "../fonts/AsepriteFont.woff2",
  variable: "--font-pixel",
  // Preloaded and only ~7 KB compressed, so the swap lands before first paint
  // on most connections; "block" measurably delayed LCP (the H1).
  display: "swap",
  fallback: ["ui-monospace", "Menlo", "monospace"],
  // The face draws caps at 6/16 of the em with tall built-in leading. Scale it
  // so 1 art pixel = 1/10 em and trim the line box around the glyphs.
  declarations: [
    { prop: "size-adjust", value: "160%" },
    { prop: "ascent-override", value: "62%" },
    { prop: "descent-override", value: "14%" },
  ],
  adjustFontFallback: false,
});

/** The titles: Archivo, bold and condensed, redrawn on a pixel grid (scripts/build-type.py). 1 art pixel = 1/20 em. */
const display = localFont({
  src: "../fonts/Bumper.woff2",
  variable: "--font-display",
  display: "swap",
  fallback: ["Impact", "Haettenschweiler", "sans-serif"],
  adjustFontFallback: false,
});

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  authors: [{ name: artistName, url: siteUrl }],
  creator: artistName,
  publisher: siteName,
  category: "Art & Design",
  formatDetection: { email: false, telephone: false, address: false },
};

export const rootViewport: Viewport = {
  themeColor: "#17112b",
  colorScheme: "dark",
};

export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    // The attribute tells Next to jump, not glide, to the top of a new page: gliding, it ended at the footer.
    <html lang={locale} className={`${sans.variable} ${pixel.variable} ${display.variable}`} data-scroll-behavior="smooth">
      <body>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${siteUrl}/#website`,
                name: siteName,
                alternateName: `${artistName} — Pixel Artist & Animator`,
                url: siteUrl,
                inLanguage: ["en", "es"],
                publisher: { "@id": personJsonLd["@id"] },
                about: { "@id": studioId },
              },
              personJsonLd,
              professionalServiceJsonLd(locale),
            ],
          }}
        />
        {children}
        {/* The tape all of this was recorded on. */}
        <div className="vhs" aria-hidden="true" />
        <Sparks />
      </body>
    </html>
  );
}
