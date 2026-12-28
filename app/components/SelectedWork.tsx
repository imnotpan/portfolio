import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { getCaseStudy } from "../data/work";
import { homeCopy } from "../lib/homeCopy";
import { localePath, type Locale } from "../lib/site";
import { BigText } from "./BigText";
import { Bumps } from "./Bumps";
import { LoopVideo } from "./LoopVideo";
import { VideoLink } from "./VideoLink";

/** look: what a narrow window should have in the middle, from 0 (left) to 1. */
type Piece = { slug: string; loop?: string; shots?: string[]; look?: number };

/** All of these were drawn at 240 x 135: here each one fills the window, games and music taking turns. */
const pieces: Piece[] = [
  { slug: "minina-carre-spreen-music-video", shots: ["christ", "arcade"], look: 0.42 },
  { slug: "platform-goblin-game-world", loop: "goblin", look: 0.3 },
  { slug: "zapping-rodi-garrido-film-intro", loop: "zapping", look: 0.03 },
  { slug: "nuclear-dome-sci-fi-world", loop: "dome", look: 0.45 },
  { slug: "esencia-lekays-music-video", loop: "esencia", look: 0.7 },
];

/** "Level mockup, enemies, tileset": only the first word keeps its capital, unless it is an acronym. */
const list = (items: string[]) => items.map((item, i) => (i && !/^[A-Z]{2}/.test(item) ? item[0].toLowerCase() + item.slice(1) : item)).join(", ").replace(/ (&|y) /g, " $1\u00a0");

/** What a phone leaves out: there the line stands beside the button, in two short rows (home.css). */
const Wide = ({ children }: { children: ReactNode }) => <span className="wide">{children}</span>;

export function SelectedWork({ locale }: { locale: Locale }) {
  const h = homeCopy[locale];

  return (
    <section className="works" id="work" aria-labelledby="work-title">
      <header className="bumps-title">
        <h2 id="work-title"><BigText>{h.work.title}</BigText></h2>
      </header>
      <Bumps>
        {pieces.map((piece) => {
          const study = getCaseStudy(piece.slug)!;
          const [name, by] = study.title.split(" — ");
          const href = localePath(locale, `/work/${study.slug}`);
          // "26M+ views" and " on YouTube".
          const views = study.stat && /^\d/.test(study.stat.value) ? `${study.stat.value} ${study.stat.label[locale]}`.split(/(?= (?:on|en) YouTube)/) : null;
          return (
            <li className="bump" data-covered="" key={piece.slug} style={{ "--look": piece.look ?? 0.5 } as CSSProperties}>
              <Link className="bump-picture" href={href} prefetch={false} aria-label={name} tabIndex={-1}>
                {piece.loop ? (
                  <LoopVideo mp4={`/media/native/${piece.loop}.mp4`} poster={`/media/native/${piece.loop}.poster.webp`} label={study.title} width={240} height={135} />
                ) : (
                  <span className="shots">
                    {piece.shots?.map((shot, index) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={shot} src={`/media/native/minina-${shot}.webp`} alt={index === 0 ? study.title : ""} width={240} height={135} loading="lazy" decoding="async" />
                    ))}
                  </span>
                )}
              </Link>
              <div className="bump-text">
                <h3><Link href={href} prefetch={false}>{name}</Link></h3>
                <p>
                  <span className="cc">
                    {by ? <span>{by}<Wide>. </Wide></span> : null}
                    <span className={views ? "wide" : undefined}>{study.kind[locale].split(" · ")[0]}</span>
                    {views ? <span><Wide>, </Wide>{views[0]}<Wide>{views[1]}</Wide></span> : <Wide>. {study.stat ? `${study.stat.value} ${study.stat.label[locale]}` : list(study.deliverables[locale])}</Wide>}
                  </span>
                </p>
                {study.youtubeId ? (
                  <VideoLink className="key key-go" youtube={study.youtubeId} film={study.film} title={study.title} closeLabel={h.dialog.close}>{h.work.watch}</VideoLink>
                ) : (
                  <Link className="key key-go" href={href} prefetch={false}>{h.work.see}</Link>
                )}
              </div>
            </li>
          );
        })}
      </Bumps>
    </section>
  );
}
