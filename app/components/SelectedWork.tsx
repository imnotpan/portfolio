import Link from "next/link";
import type { CSSProperties } from "react";
import { getCaseStudy } from "../data/work";
import { homeCopy } from "../lib/homeCopy";
import { localePath, type Locale } from "../lib/site";
import { LoopVideo } from "./LoopVideo";
import { Panels } from "./Panels";
import { VideoLink } from "./VideoLink";

/** look: what a place narrower than the drawing should have in the middle, from 0 (left) to 1. */
type Piece = { slug: string; loop?: string; shots?: string[]; look?: number };

/** Three and no more, all drawn at 240 x 135: the first one is the big one. The rest of the drawings come right under them. */
const pieces: Piece[] = [
  { slug: "minina-carre-spreen-music-video", shots: ["christ", "arcade"], look: 0.42 },
  { slug: "platform-goblin-game-world", loop: "goblin", look: 0.3 },
  { slug: "zapping-rodi-garrido-film-intro", loop: "zapping", look: 0.03 },
];

export function SelectedWork({ locale }: { locale: Locale }) {
  const h = homeCopy[locale];

  return (
    <Panels>
      {pieces.map((piece) => {
        const study = getCaseStudy(piece.slug)!;
        const [name, by] = study.title.split(" — ");
        const href = localePath(locale, `/work/${study.slug}`);
        // "26M+ views", without where, or else what it is.
        const views = study.stat && /^\d/.test(study.stat.value) ? `${study.stat.value} ${study.stat.label[locale]}`.split(/ (?:on|en) YouTube/)[0] : null;
        const line = [by, views ?? study.kind[locale].split(" · ")[0]].filter(Boolean).join(". ");
        return (
          <li className="panel" key={piece.slug} style={{ "--look": piece.look ?? 0.5 } as CSSProperties}>
            <Link className="panel-picture" href={href} prefetch={false} aria-label={name} tabIndex={-1}>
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
            <div className="panel-text">
              <h3><Link href={href} prefetch={false}>{name}</Link></h3>
              {study.youtubeId ? (
                <VideoLink className="key key-go" youtube={study.youtubeId} film={study.film} title={study.title} closeLabel={h.dialog.close}>{h.work.watch}</VideoLink>
              ) : (
                <Link className="key key-go" href={href} prefetch={false}>{h.work.see}</Link>
              )}
              <p><span className="cc">{line}</span></p>
            </div>
          </li>
        );
      })}
    </Panels>
  );
}
