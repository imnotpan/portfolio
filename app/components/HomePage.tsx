import Link from "next/link";
import { getService } from "../data/services";
import { artworks, categories, getCaseStudy } from "../data/work";
import { copy } from "../lib/copy";
import { focusFit, pixelFit } from "../lib/tiles";
import { getMedia } from "../lib/media";
import { absoluteUrl, artistName, contactEmail, localePath, mailto, personJsonLd, steamHayakuUrl, steamRockBottomUrl, type Locale } from "../lib/site";
import { homeCopy } from "../lib/homeCopy";
import { videoJsonLd } from "../lib/schema";
import { Backdrop } from "./Backdrop";
import { BigText } from "./BigText";
import { Footer } from "./Footer";
import { GalleryShell, type LightboxItem } from "./GalleryShell";
import { JsonLd } from "./JsonLd";
import { Night } from "./Night";
import { PixelArt } from "./PixelArt";
import { DiscordKey, InstagramKey, MailKey } from "./Reach";
import { Room } from "./Room";
import { SelectedWork } from "./SelectedWork";
import { SiteHeader } from "./SiteHeader";
import { StudioAdscadia } from "./StudioAdscadia";
import { VideoLink } from "./VideoLink";
import "../home.css";

/** The two showreels (scripts/build-reel.py). */
const reels = ["games", "brands"] as const;
/** Music videos and the film intro, biggest audience first. */
const filmSlugs = ["minina-carre-spreen-music-video", "esa-noche-marcianeke-music-video", "zapping-rodi-garrido-film-intro", "esencia-lekays-music-video"];

/** Without scripts the zoom of a tile is the one for a square of this size; GalleryShell gives each one its own. */
const EDGE = 480;
/** What the picture may leave free in its tile, filled with the art's own edge colours. */
const MAX_GAP = 0.15;

type Fit = { style: React.CSSProperties; horizontalGap: boolean };

/** Smooth illustrations have no pixel grid to protect: size the box so the crop is 15% lighter, never below "contain". */
function softFit(width: number, height: number, wide: boolean, maxGap: number): Fit {
  const aspect = wide ? 2 : 1; // tile width over height
  const cover = Math.max(aspect / width, 1 / height);
  const contain = Math.min(aspect / width, 1 / height);
  const scale = Math.max(cover * (1 - maxGap), contain);
  const bw = ((width * scale) / aspect) * 100;
  const bh = height * scale * 100;
  return { style: { "--bw": `${bw}%`, "--bh": `${bh}%` } as React.CSSProperties, horizontalGap: bw < 99.5 };
}

/** Continues the picture into the tile's gap with the colours of the edges it meets. */
function gapBackground(entry: ReturnType<typeof getMedia>, horizontalGap: boolean) {
  const { edge } = entry;
  if (!edge) return entry.bg;
  return horizontalGap ? `linear-gradient(to right, ${edge.l} 50%, ${edge.r} 50%)` : `linear-gradient(to bottom, ${edge.t} 50%, ${edge.b} 50%)`;
}

export function HomePage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const h = homeCopy[locale];
  const lang = locale === "es" ? "?l=spanish" : "";
  const steam = (
    <>
      {h.work.now} <a href={steamRockBottomUrl + lang} target="_blank" rel="noopener noreferrer">Rock Bottom</a> {h.work.and}{" "}
      <a href={steamHayakuUrl + lang} target="_blank" rel="noopener noreferrer">Hayaku!</a>
    </>
  );
  const caseHref = (slug: string) => localePath(locale, `/work/${slug}`);
  const categoryLabel = Object.fromEntries(categories.map((category) => [category.id, category.label[locale]]));
  // The characters have just been on the shelf: here the drawer with them is the last one.
  const galleryCategories = categories
    .filter((category) => artworks.some((artwork) => artwork.category === category.id))
    .sort((a, b) => Number(a.id === "characters") - Number(b.id === "characters"));

  const lightboxItems: LightboxItem[] = artworks.map((artwork) => {
    const entry = getMedia(artwork.src);
    return {
      id: artwork.id,
      title: artwork.title[locale],
      category: artwork.category,
      categoryLabel: artwork.credit?.[locale] ?? categoryLabel[artwork.category],
      src: entry.src,
      webm: entry.webm,
      poster: entry.poster,
      video: entry.video,
      width: entry.width,
      height: entry.height,
      nativeWidth: entry.nativeWidth,
      nativeHeight: entry.nativeHeight,
      pixelated: entry.pixelated,
      bg: entry.bg,
      specs: entry.pixelated
        ? [
            entry.frames ? `${entry.frames} ${t.gallery.frames}` : "",
            entry.fps ? `${entry.fps} fps` : "",
            `${entry.nativeWidth}×${entry.nativeHeight} px ${t.gallery.native}`,
          ]
            .filter(Boolean)
            .join(" · ")
        : undefined,
      caseHref: artwork.project ? caseHref(artwork.project) : undefined,
    };
  });

  const gamesService = getService("game-pixel-art")!;
  const videosService = getService("pixel-art-music-videos")!;
  const films = filmSlugs.map((slug) => getCaseStudy(slug)).filter((study) => study?.youtubeId);

  return (
    <>
      <SiteHeader locale={locale} alternatePath={locale === "en" ? "/es" : "/"} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            ...films.map((study) => (study ? videoJsonLd(study, locale) : undefined)).filter(Boolean),
            {
          "@type": "CollectionPage",
          "@id": `${absoluteUrl(localePath(locale, "/"))}#work`,
          name: `${artistName} — ${t.gallery.title}`,
          inLanguage: locale,
          about: { "@id": personJsonLd["@id"] },
          mainEntity: {
            "@type": "ItemList",
            itemListElement: artworks.map((artwork, index) => ({
              "@type": "ListItem",
              position: index + 1,
              item: {
                "@type": "ImageObject",
                name: artwork.title[locale],
                description: artwork.credit?.[locale] ?? categoryLabel[artwork.category],
                contentUrl: absoluteUrl(getMedia(artwork.src).poster ?? getMedia(artwork.src).src),
                creator: { "@id": personJsonLd["@id"] },
                creditText: artistName,
                copyrightNotice: `© ${artistName}`,
                ...(artwork.project ? { url: absoluteUrl(caseHref(artwork.project)) } : {}),
              },
            })),
          },
            },
          ],
        }}
      />

      {/* The world that is on at the top is also behind the wall of pictures and around the portal. */}
      <Backdrop under=".bump:last-child, .archive, .portal-track" />
      <main id="main">
        {/* A character as big as the window, in a world that can be changed, and a cartridge for each of the others. */}
        <div className="show">
        {/* The first screen stays in place while the works go by: only its beginning is a place to go to. */}
        <i className="show-top" id="characters" />
        <Room deck={h.deck}>
          <h1 id="intro-title"><BigText>{h.hero.title}</BigText></h1>
          <p className="cc"><span className="room-me">{h.hero.who} </span><span className="room-lead">{h.hero.lead}</span><span className="room-now"> {steam}</span></p>
          <div className="room-links">
            <MailKey locale={locale} className="key key-hot" href={mailto(t.contact.subject, t.contact.body)}>
              <span className="mail-long">{contactEmail}</span>
              <span className="mail-short">{h.hero.contact}</span>
            </MailKey>
            <VideoLink
              className="key"
              files={reels.map((id) => ({ id: `reel-${id}`, label: h.hero.reels[id], src: `/media/reel/imnotapan-${id}.mp4`, poster: `/media/reel/imnotapan-${id}.poster.webp` }))}
              title="IMNOTAPAN, reel"
              closeLabel={h.dialog.close}
            >
              {h.hero.reel}
            </VideoLink>
          </div>
        </Room>

        <SelectedWork locale={locale} />
        </div>

        <section className="archive" id="archive" aria-labelledby="archive-title">
          <header className="archive-head">
            <h2 id="archive-title"><BigText>{h.gallery.title}</BigText></h2>
            <p className="cc archive-now">{steam}</p>
          </header>
          <GalleryShell
            items={lightboxItems}
            filters={galleryCategories.map((category) => ({ id: category.id, label: category.label[locale] }))}
            labels={{ ...t.gallery, filter: t.filter }}
          >
            {artworks.map((artwork) => {
              const entry = getMedia(artwork.src);
              const href = artwork.project ? caseHref(artwork.project) : entry.src;
              const contain = artwork.fit === "contain";
              const wide = artwork.wide ?? false;
              // Scenes fill the whole cell: bars there read as a mistake.
              const maxGap = !wide && artwork.category === "characters" ? MAX_GAP : 0;
              const [nw, nh] = [entry.nativeWidth, entry.nativeHeight];
              const across = wide ? 2 : 1;
              const focus = entry.pixelated ? artwork.focus : undefined;
              const fit: Fit | undefined = entry.pixelated
                ? {
                    style: {
                      "--nw": nw,
                      "--nh": nh,
                      ...(focus ? { "--fx": focus.x, "--fy": focus.y } : {}),
                      "--s": focus ? focusFit(nw, nh, EDGE * across, EDGE, focus.zoom) : pixelFit(nw, nh, EDGE * across, EDGE, { contain, maxGap: 0 }),
                    } as React.CSSProperties,
                    horizontalGap: !focus && nw / nh < across,
                  }
                : contain
                  ? undefined
                  : softFit(entry.width, entry.height, wide !== false, maxGap);
              const sizes = entry.pixelated
                ? { "data-nw": nw, "data-nh": nh, "data-gap": maxGap, "data-contain": contain ? 1 : 0, "data-fx": focus?.x, "data-zoom": focus?.zoom }
                : undefined;
              // Sprites stand on the floor of their frame: anchor them to the bottom.
              const anchor = artwork.focus ? " tile-focus" : artwork.category === "characters" && !contain ? " tile-floor" : "";
              return (
                <a
                  key={artwork.id}
                  className={`tile${wide === true ? " tile-wide" : wide ? " tile-wide-desktop" : ""}${entry.pixelated ? " tile-px" : ""}${contain ? " tile-contain" : ""}${anchor}${artwork.align === "right" ? " tile-right" : ""}${artwork.from ? " tile-from" : ""}`}
                  href={href}
                  data-id={artwork.id}
                  data-category={artwork.category}
                  {...sizes}
                  style={{ background: artwork.bg ?? (fit && !contain ? gapBackground(entry, fit.horizontalGap) : entry.bg), ...fit?.style, ...(artwork.from ? { "--from": artwork.from } : {}) } as React.CSSProperties}
                >
                  <PixelArt
                    src={artwork.src}
                    alt={`${artwork.title[locale]} — ${categoryLabel[artwork.category]}, ${t.byline}`}
                    variant="thumb"
                    sizes="(max-width: 720px) 50vw, 33vw"
                  />
                  <span className="tile-meta">
                    <span className="tile-title">{artwork.title[locale]}</span>
                    {artwork.credit ? <span className="tile-cat">{artwork.credit[locale]}</span> : null}
                  </span>
                </a>
              );
            })}
          </GalleryShell>
          <p className="work-links">
            <Link className="key key-small" href={localePath(locale, `/${gamesService.slug}`)}>{gamesService.name[locale]}</Link>
            <Link className="key key-small" href={localePath(locale, `/${videosService.slug}`)}>{videosService.name[locale]}</Link>
          </p>
        </section>

        <StudioAdscadia locale={locale} />

        <section className="night" id="contact" aria-labelledby="contact-title">
          <Night />
          <div className="night-text">
            <h2 id="contact-title"><BigText>{h.contact.title}</BigText></h2>
            <p className="cc">{h.contact.lead} {h.contact.formats}</p>
            <p className="night-keys">
              <MailKey locale={locale} className="key key-hot" href={mailto(t.contact.subject, t.contact.body)} />
              <DiscordKey locale={locale} className="key" />
              <InstagramKey className="key" />
            </p>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </>
  );
}
