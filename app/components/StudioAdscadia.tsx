import localFont from "next/font/local";
import { adscadia } from "../lib/adscadia";
import { homeCopy } from "../lib/homeCopy";
import type { Locale } from "../lib/site";
import { LoopVideo } from "./LoopVideo";
import { PortalStage } from "./PortalStage";

/** The title face of adscadia.com: nothing in here looks like the rest of the page. */
const anton = localFont({ src: "../fonts/Anton.woff2", variable: "--font-anton", display: "swap", preload: false, fallback: ["Impact", "Haettenschweiler", "sans-serif"], adjustFontFallback: false });

/** The studio Kevin runs, on the other side of a portal: its city, its letters, its colours, and its two games. */
export function StudioAdscadia({ locale }: { locale: Locale }) {
  const t = homeCopy[locale].studio;
  const site = locale === "es" ? adscadia.url : `${adscadia.url}/en`;

  return (
    <section className={`portal ${anton.variable}`} aria-labelledby="studio-title">
      <i className="portal-anchor" id="adscadia" />
      <PortalStage say={t.say}>
        <h2 id="studio-title" className="city-name">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/adscadia/lettering-small.webp" alt={t.title} width={170} height={46} loading="lazy" decoding="async" />
        </h2>
      </PortalStage>

      <div className="studio">
        <div className="studio-what">
          <p className="studio-lead">{t.lead}</p>
          <a className="slab slab-acid" href={site} target="_blank" rel="noopener">{t.visit}</a>
        </div>

        <article className="game game-jere">
          <a className="game-screen" href={site} target="_blank" rel="noopener" aria-label={`${t.jere.title}, ${t.visit}`}>
            <LoopVideo label={t.jere.video} mp4="/media/adscadia/jere-klein.mp4" poster="/media/adscadia/jere-klein.poster.webp" width={960} height={540} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="game-logo" src="/media/adscadia/jere-logo.webp" alt="" width={169} height={88} loading="lazy" decoding="async" />
          </a>
          <div className="game-foot">
            <h3>{t.jere.title}</h3>
            <p className="game-who">{t.jere.who}</p>
            <p>{t.jere.line}</p>
            <p className="game-keys">
              <a className="slab" href={adscadia.jereKlein.appStore} target="_blank" rel="noopener">{t.appStore}</a>
              <a className="slab" href={adscadia.jereKlein.googlePlay} target="_blank" rel="noopener">{t.googlePlay}</a>
            </p>
          </div>
        </article>

        <article className="game">
          <a className="game-screen" href={adscadia.skateRush} target="_blank" rel="noopener" aria-label={`${t.skate.title}: ${t.skate.play}`}>
            <LoopVideo label={t.skate.video} mp4="/media/adscadia/skate-rush.mp4" poster="/media/adscadia/skate-rush.poster.webp" width={960} height={540} />
          </a>
          <div className="game-foot">
            <h3>{t.skate.title}</h3>
            <p>{t.skate.line}</p>
            <p className="game-keys">
              <a className="slab" href={adscadia.skateRush} target="_blank" rel="noopener">{t.skate.play}</a>
            </p>
          </div>
        </article>
      </div>
      <i className="portal-end" aria-hidden="true" />
    </section>
  );
}
