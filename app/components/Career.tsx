import { adscadia } from "../lib/adscadia";
import { steamHayakuUrl, steamRockBottomUrl, type Locale } from "../lib/site";

/** Studio roles and games, newest first. Facts only: what it is, what Kevin does there and since when. */
type Words = Record<Locale, string>;
const games: { name: Words; role: Words; when: Words; state?: Words; href?: Words }[] = [
  {
    name: { en: "Rock Bottom", es: "Rock Bottom" },
    href: { en: steamRockBottomUrl, es: `${steamRockBottomUrl}?l=spanish` },
    state: { en: "Steam · In development", es: "Steam · En desarrollo" },
    role: { en: "Artist & animator", es: "Artista y animador" },
    when: { en: "Oct 2026 – present", es: "Oct 2026 – actualidad" },
  },
  {
    name: { en: "Hayaku! Island of Darkness", es: "Hayaku! Island of Darkness" },
    href: { en: steamHayakuUrl, es: `${steamHayakuUrl}?l=spanish` },
    state: { en: "Steam · In development", es: "Steam · En desarrollo" },
    role: { en: "Tileset & background artist", es: "Artista de tiles y fondos" },
    when: { en: "Jun 2026 – present", es: "Jun 2026 – actualidad" },
  },
  {
    name: { en: "Jere Klein, the official game", es: "Jere Klein, el juego oficial" },
    href: { en: adscadia.jereKlein.googlePlay, es: adscadia.jereKlein.googlePlay },
    state: { en: "iPhone and Android · Released", es: "iPhone y Android · Publicado" },
    role: { en: "Made by my studio, Adscadia", es: "Hecho por mi estudio, Adscadia" },
    when: { en: "Released December 11, 2026", es: "Publicado el 11 de diciembre de 2026" },
  },
  {
    name: { en: "GameyGamepad", es: "GameyGamepad" },
    role: { en: "Lead pixel artist · game mockups & animation", es: "Lead pixel artist · mockups de juego y animación" },
    when: { en: "Jul 2025 – Mar 2026", es: "Jul 2025 – Mar 2026" },
  },
];

const words = {
  en: { title: "Experience", project: "Project", role: "Role", when: "Period" },
  es: { title: "Experiencia", project: "Proyecto", role: "Rol", when: "Periodo" },
};

export function Career({ locale }: { locale: Locale }) {
  const t = words[locale];
  return (
    <section className="about-credits" aria-labelledby="career-title">
      <h2 id="career-title" className="about-section-title">{t.title}</h2>
      <ol className="credits">
        <li className="credits-head" aria-hidden="true">
          <span>{t.project}</span>
          <span>{t.role}</span>
          <span>{t.when}</span>
        </li>
        {games.map(({ name, href, state, role, when }) => (
          <li key={name.en} className="credit">
            <span className="credit-project">
              {href ? (
                <a href={href[locale]} target="_blank" rel="noopener noreferrer">{name[locale]} ↗</a>
              ) : (
                <span className="credit-name">{name[locale]}</span>
              )}
              {state ? <span className="credit-kind">{state[locale]}</span> : null}
            </span>
            <span className="credit-role">
              <span className="credit-label">{t.role}: </span>
              {role[locale]}
            </span>
            <span className="credit-result">
              <span className="credit-label">{t.when}: </span>
              {when[locale]}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
