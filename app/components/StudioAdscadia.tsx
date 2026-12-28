import localFont from "next/font/local";
import { adscadia } from "../lib/adscadia";
import { homeCopy } from "../lib/homeCopy";
import type { Locale } from "../lib/site";
import { LoopVideo } from "./LoopVideo";

/** The title face of adscadia.com. */
const anton = localFont({ src: "../fonts/Anton.woff2", variable: "--font-anton", display: "swap", preload: false, fallback: ["Impact", "Haettenschweiler", "sans-serif"], adjustFontFallback: false });

/** The studio Kevin runs, in one strip: what it is, the way there, and its first game. */
export function StudioAdscadia({ locale }: { locale: Locale }) {
  const t = homeCopy[locale].studio;

  return (
    <section className={`studio ${anton.variable}`} id="adscadia" aria-labelledby="studio-title">
      <div className="studio-what">
        <h2 id="studio-title">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/adscadia/lettering-small.webp" alt={t.title} width={170} height={46} loading="lazy" decoding="async" />
        </h2>
        <p><span>{t.lead}</span></p>
        <a className="studio-go" href={adscadia.home[locale]} target="_blank" rel="noopener">{t.visit}</a>
      </div>

      <a className="studio-game" href={adscadia.jereKlein.page[locale]} target="_blank" rel="noopener">
        <span className="studio-screen">
          <LoopVideo label={t.video} mp4="/media/adscadia/jere-klein.mp4" poster="/media/adscadia/jere-klein.poster.webp" width={960} height={540} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/adscadia/jere-logo.webp" alt="" width={169} height={88} loading="lazy" decoding="async" />
        </span>
        <span className="studio-line"><span>{t.jere}</span></span>
      </a>
    </section>
  );
}
