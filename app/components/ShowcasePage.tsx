import Link from "next/link";
import type { Metadata } from "next";
import moves from "../data/moves.json";
import { getService } from "../data/services";
import { backgrounds, boss, enemies, showcases, type Showcase } from "../data/showcases";
import { getCaseStudy } from "../data/work";
import worlds from "../data/worlds.json";
import { copy } from "../lib/copy";
import { homeCopy } from "../lib/homeCopy";
import { serviceJsonLd } from "../lib/schema";
import { absoluteUrl, localePath, mailto, pageMetadata, personJsonLd, siteName, type Locale } from "../lib/site";
import { Backdrop } from "./Backdrop";
import { Footer } from "./Footer";
import { JsonLd } from "./JsonLd";
import { PixelArt } from "./PixelArt";
import { DiscordKey, MailKey } from "./Reach";
import { Scenery } from "./Scenery";
import { Shot } from "./Shot";
import { SiteHeader } from "./SiteHeader";
import "../showcase.css";

const words = {
  en: { frames: "frames", layers: "layers", boss: "Goblin King, a boss in six animations", enemies: "Enemies and creatures", project: "See the project", next: "See also", die: "Death", cta: "Need one for your game?" },
  es: { frames: "cuadros", layers: "capas", boss: "Rey goblin, un jefe en seis animaciones", enemies: "Enemigos y criaturas", project: "Ver el proyecto", next: "También", die: "Muerte", cta: "¿Necesitas uno para tu juego?" },
} satisfies Record<Locale, unknown>;

type Anims = Record<string, { anims: Record<string, number[][]> }>;

/** How many different drawings an animation has and how long it takes, read from the animation itself. */
function facts(hero: string, move: string, locale: Locale) {
  const steps = (moves as unknown as Anims)[hero].anims[move];
  const seconds = (steps.reduce((sum, [, ms]) => sum + ms, 0) / 1000).toFixed(1);
  return `${new Set(steps.map(([frame]) => frame)).size} ${words[locale].frames} · ${locale === "es" ? seconds.replace(".", ",") : seconds} s`;
}

function layersOf(world: keyof typeof worlds) {
  const { back, floor, front } = worlds[world];
  return back.length + floor.length + front.length;
}

export function showcaseMetadata(showcase: Showcase, locale: Locale): Metadata {
  return pageMetadata({
    locale,
    path: `/${showcase.slug}`,
    title: showcase.title[locale],
    description: showcase.description[locale],
    image: `/og/${showcase.slug}.jpg`,
    imageAlt: `${showcase.name[locale]} — ${copy[locale].byline}`,
  });
}

export function ShowcasePage({ showcase, locale }: { showcase: Showcase; locale: Locale }) {
  const t = copy[locale];
  const w = words[locale];
  const { names, moves: verbs } = homeCopy[locale].deck;
  // A studio looks for a "death" animation: on the home the button says "fall".
  const verb = (move: string) => (move === "die" ? w.die : verbs[move as keyof typeof verbs]);
  const path = `/${showcase.slug}`;
  const url = absoluteUrl(localePath(locale, path));
  const games = getService("game-pixel-art")!;
  const studies = showcase.cases.map((slug) => getCaseStudy(slug)!);
  const other = showcases.find((one) => one.slug !== showcase.slug)!;
  const isBoss = showcase.slug === "boss-and-enemy-sprites";
  const listed = isBoss
    ? [...boss.moves.map((move) => `${names.boss}: ${verb(move)}`), ...enemies.map(({ hero, moves: all }) => `${names[hero]}: ${all.map(verb).join(", ")}`)]
    : backgrounds.map(({ world, name }) => `${name[locale]}, ${layersOf(world)} ${w.layers}`);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            serviceJsonLd(showcase.slug, locale),
            {
              "@type": "CollectionPage",
              "@id": `${url}#page`,
              url,
              name: showcase.name[locale],
              description: showcase.description[locale],
              inLanguage: locale,
              about: { "@id": `${url}#service` },
              author: { "@id": personJsonLd["@id"] },
              primaryImageOfPage: absoluteUrl(`/og/${showcase.slug}.jpg`),
              mainEntity: {
                "@type": "ItemList",
                itemListElement: listed.map((name, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  item: { "@type": "VisualArtwork", name, artform: "Pixel art", creator: { "@id": personJsonLd["@id"] } },
                })),
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: siteName, item: absoluteUrl(localePath(locale, "/")) },
                { "@type": "ListItem", position: 2, name: games.name[locale], item: absoluteUrl(localePath(locale, `/${games.slug}`)) },
                { "@type": "ListItem", position: 3, name: showcase.name[locale], item: url },
              ],
            },
          ],
        }}
      />
      <SiteHeader locale={locale} alternatePath={localePath(locale === "en" ? "es" : "en", path)} />

      <Backdrop world={showcase.world} />
      <main id="main" className="showcase">
        <div className="show-in">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href={localePath(locale, `/${games.slug}`)}>← {games.name[locale]}</Link>
          </nav>
          <header className="case-head">
            <p className="kicker">{showcase.kicker[locale]}</p>
            <h1>{showcase.h1[locale]}</h1>
            <p className="case-summary">{showcase.lead[locale]}</p>
          </header>
        </div>

        {isBoss ? (
          <>
            <section aria-labelledby="boss-title">
              <h2 id="boss-title" className="show-in show-title">{w.boss}</h2>
              <div className="shots-wall shots-boss">
                {boss.moves.map((move, index) => (
                  <figure key={move} className="shot">
                    <Shot hero={boss.hero} world={boss.world} moves={[move]} need={[157, 122]} along={index * 137} label={`${names.boss}, ${verb(move)}. ${t.byline}`} />
                    <figcaption>
                      <strong>{verb(move)}</strong>
                      <span>{facts(boss.hero, move, locale)}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
            <section aria-labelledby="enemies-title">
              <h2 id="enemies-title" className="show-in show-title">{w.enemies}</h2>
              <div className="shots-wall shots-enemies">
                {enemies.map(({ hero, world, moves: all }) => (
                  <figure key={hero} className="shot">
                    <Shot hero={hero} world={world} moves={all} need={[96, 92]} label={`${names[hero]}: ${all.map(verb).join(", ")}. ${t.byline}`} />
                    <figcaption>
                      <strong>{names[hero]}</strong>
                      <span>{all.map(verb).join(", ").toLowerCase()}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          </>
        ) : (
          <div className="sceneries">
            {backgrounds.map(({ world, name, note, project }) => (
              <figure key={world} className="scenery">
                <div className="scenery-view">
                  <Scenery world={world} label={`${name[locale]}, ${note[locale]}. ${t.byline}`} />
                </div>
                <figcaption>
                  <h2>{name[locale]}</h2>
                  <span>{`${layersOf(world)} ${w.layers}. ${note[locale]}`}</span>
                  {project ? <Link href={localePath(locale, `/work/${project}`)}>{w.project}</Link> : null}
                </figcaption>
              </figure>
            ))}
          </div>
        )}

        <div className="show-in">
          <div className="case-body">
            <div className="case-text">
              <h2 className="show-how">{showcase.how.title[locale]}</h2>
              {showcase.how.text[locale].map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
            <dl className="case-facts" aria-label={t.caseStudy.details}>
              <div>
                <dt>{t.service.makes}</dt>
                <dd>
                  <ul>
                    {showcase.makes[locale].map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt>{t.service.formats}</dt>
                <dd>{showcase.formats[locale]}</dd>
              </div>
              <div>
                <dt>{w.next}</dt>
                <dd>
                  <Link href={localePath(locale, `/${other.slug}`)}>{other.name[locale]}</Link>
                  <br />
                  <Link href={localePath(locale, `/${games.slug}`)}>{games.name[locale]}</Link>
                </dd>
              </div>
            </dl>
          </div>

          <section className="case-cta" aria-labelledby="show-cta-title">
            <h2 id="show-cta-title">{w.cta}</h2>
            <div className="button-row">
              <MailKey locale={locale} className="button button-primary" href={mailto(`${t.contact.subject} (${showcase.name[locale]})`, t.contact.body)} />
              <DiscordKey locale={locale} className="button button-ghost" />
            </div>
          </section>

          <section className="case-more" aria-labelledby="projects-title">
            <h2 id="projects-title" className="kicker">{t.service.projects}</h2>
            <div className="more-grid">
              {studies.map((study) => (
                <Link key={study.slug} className="more-card" href={localePath(locale, `/work/${study.slug}`)}>
                  <PixelArt src={study.cover} alt={`${study.title} — ${t.byline}`} variant="thumb" />
                  <span>
                    <strong>{study.title}</strong>
                    {study.kind[locale]}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer locale={locale} />
    </>
  );
}
