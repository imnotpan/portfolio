import type { Hero } from "../lib/stage";
import type { Locale } from "../lib/site";
import type { WorldId } from "../lib/world";
import type { Localized } from "./work";

/**
 * Two pages where the art itself answers what a studio looks for: a boss with its whole set, and backgrounds that move.
 * Every claim is already on the site. Don't add rates, engines, dates or clients without the owner.
 */
export type Showcase = {
  slug: "boss-and-enemy-sprites" | "parallax-backgrounds";
  name: Localized;
  title: Localized;
  description: Localized;
  kicker: Localized;
  h1: Localized;
  lead: Localized;
  how: { title: Localized; text: Record<Locale, string[]> };
  makes: Record<Locale, string[]>;
  formats: Localized;
  /** Case studies to go on with. */
  cases: string[];
  /** World behind the words. */
  world: WorldId;
};

export const showcases: Showcase[] = [
  {
    slug: "boss-and-enemy-sprites",
    name: { en: "Boss & enemy sprites", es: "Jefes y enemigos" },
    title: {
      en: "Boss & Enemy Sprites by a Freelance Pixel Artist for Hire",
      es: "Jefes y enemigos en pixel art para tu juego | Kevin Medina",
    },
    description: {
      en: "Freelance pixel artist for hire: animated bosses and enemies for indie games. See a full boss set: idle, run, three attacks and death, with frames and timing.",
      es: "Pixel artist freelance: jefes y enemigos animados para juegos indie. Mira un jefe completo, con reposo, carrera, tres ataques y muerte, sus cuadros y sus tiempos.",
    },
    kicker: { en: "Game art · for hire", es: "Arte de juego · freelance" },
    h1: { en: "Boss and enemy sprites", es: "Jefes y enemigos en pixel art" },
    lead: {
      en: "I’m Kevin Medina, a freelance pixel artist and animator for hire. I design bosses and enemies for indie games and animate the whole set. Here is one boss, move by move.",
      es: "Soy Kevin Medina, artista de pixel art y animador freelance. Diseño jefes y enemigos para juegos indie y animo el set completo. Aquí va un jefe, animación por animación.",
    },
    how: {
      title: { en: "How I animate a boss", es: "Cómo animo un jefe" },
      text: {
        en: [
          "Every attack has three parts: the warning, the hit and the recovery. The player has to read the first one in time. In the Goblin King’s first attack they last 680, 70 and 470 milliseconds.",
          "Size, palette and silhouette are settled first, in a gameplay screen with the player and the ground, before anything gets animated.",
          "You get sprite sheets ready for the engine and the layered .aseprite file, with the time of every frame.",
        ],
        es: [
          "Cada ataque tiene tres partes: el aviso, el golpe y la recuperación. El jugador tiene que leer la primera a tiempo. En el primer ataque del Rey goblin duran 680, 70 y 470 milisegundos.",
          "El tamaño, la paleta y la silueta se definen primero, en una pantalla de gameplay con el jugador y el suelo, antes de animar nada.",
          "Recibes sprite sheets listos para el motor y el archivo .aseprite por capas, con el tiempo de cada cuadro.",
        ],
      },
    },
    makes: {
      en: ["Bosses", "Enemies & creatures", "Attacks with a clear warning", "Hit & death animations", "Attack effects"],
      es: ["Jefes", "Enemigos y criaturas", "Ataques con aviso claro", "Animaciones de daño y muerte", "Efectos de ataque"],
    },
    formats: { en: "Engine-ready sprite sheets, layered .aseprite / .png", es: "Sprite sheets listos para el motor, .aseprite / .png por capas" },
    cases: ["castle-environment-mockup", "nuclear-dome-sci-fi-world", "platform-goblin-game-world", "celtic-fantasy-world"],
    world: "castle",
  },
  {
    slug: "parallax-backgrounds",
    name: { en: "Parallax backgrounds", es: "Fondos con parallax" },
    title: {
      en: "Parallax Pixel Art Backgrounds | Freelance Artist for Hire",
      es: "Fondos parallax en pixel art para juegos | Kevin Medina",
    },
    description: {
      en: "Freelance pixel artist for hire: parallax backgrounds for 2D games, drawn in separate layers. Seven worlds that move on the page, from a castle to a bamboo forest.",
      es: "Pixel artist freelance: fondos con parallax para juegos 2D, dibujados en capas separadas. Siete mundos que se mueven en la página, de un castillo a un bosque de bambú.",
    },
    kicker: { en: "Game art · for hire", es: "Arte de juego · freelance" },
    h1: { en: "Parallax backgrounds in pixel art", es: "Fondos con parallax en pixel art" },
    lead: {
      en: "I’m Kevin Medina, a freelance pixel artist for hire. I draw backgrounds for 2D games in separate layers, so each one moves at its own speed. Here are seven. They follow your scroll and your mouse.",
      es: "Soy Kevin Medina, artista de pixel art freelance. Dibujo fondos para juegos 2D en capas separadas, y cada una se mueve a su propia velocidad. Aquí hay siete. Siguen tu scroll y tu mouse.",
    },
    how: {
      title: { en: "How I deliver a background", es: "Cómo entrego un fondo" },
      text: {
        en: [
          "Every layer goes on its own, from the sky to the ground, and repeats from side to side. The team sets the speed of each one inside the engine and can swap a piece without asking me for a new export.",
          "Each world keeps to a small palette, so characters and enemies read well over the scenery.",
          "I also draw the tilesets that go in front. Right now I’m the tileset and background artist on Hayaku! Island of Darkness, a game in development for Steam.",
        ],
        es: [
          "Cada capa va por separado, del cielo al suelo, y se repite de lado a lado. El equipo ajusta la velocidad de cada una en el motor y puede cambiar una pieza sin pedirme otra exportación.",
          "Cada mundo usa una paleta acotada, para que personajes y enemigos se lean bien sobre el escenario.",
          "También dibujo los tilesets que van delante. Ahora soy artista de tiles y fondos en Hayaku! Island of Darkness, un juego en desarrollo para Steam.",
        ],
      },
    },
    makes: {
      en: ["Layered backgrounds", "Clouds, snow, dust & embers", "Modular tilesets", "Gameplay mockups"],
      es: ["Fondos por capas", "Nubes, nieve, polvo y brasas", "Tilesets modulares", "Mockups de gameplay"],
    },
    formats: { en: "One .png per layer and the layered .aseprite", es: "Un .png por capa y el .aseprite con las capas" },
    cases: ["nuclear-dome-sci-fi-world", "castle-environment-mockup", "western-world-environment-art", "platform-goblin-game-world"],
    world: "forest",
  },
];

export function getShowcase(slug: Showcase["slug"]) {
  return showcases.find((showcase) => showcase.slug === slug)!;
}

/** The boss, one tile per animation. */
export const boss: { hero: Hero; world: WorldId; moves: string[] } = {
  hero: "boss",
  world: "castle",
  moves: ["idle", "run", "attack", "attack2", "attack3", "die"],
};

/** The rest of the cast that bites. Each one does everything it knows in one tile; the first one needs two. */
export const enemies: { hero: Hero; world: WorldId; moves: string[] }[] = [
  { hero: "shaman", world: "forest", moves: ["idle", "run", "attack", "attack2"] },
  { hero: "lizard", world: "nova", moves: ["idle", "run", "attack", "attack2"] },
  { hero: "wolf", world: "pagoda", moves: ["idle", "run", "bite", "energy", "die"] },
  { hero: "orc", world: "western", moves: ["idle", "run", "attack", "charge", "die"] },
  { hero: "goblin", world: "castle", moves: ["idle", "run", "attack", "die"] },
  { hero: "judge", world: "dome", moves: ["run", "attack"] },
  { hero: "fox", world: "field", moves: ["idle", "run", "attack", "attack2"] },
];

/** The backgrounds, in the order they go by. `note`: only what can be seen in the picture. */
export const backgrounds: { world: WorldId; name: Localized; note: Localized; project?: string }[] = [
  { world: "nova", name: { en: "Beach market", es: "Mercado en la playa" }, note: { en: "Sea, moon and crystals", es: "Mar, luna y cristales" } },
  { world: "forest", name: { en: "Bamboo forest", es: "Bosque de bambú" }, note: { en: "Falling leaves", es: "Hojas que caen" } },
  { world: "western", name: { en: "Desert", es: "Desierto" }, note: { en: "Dust in the wind", es: "Polvo en el viento" }, project: "western-world-environment-art" },
  { world: "dome", name: { en: "Nuclear Dome", es: "Nuclear Dome" }, note: { en: "Arena under a dome", es: "Arena bajo una cúpula" }, project: "nuclear-dome-sci-fi-world" },
  { world: "pagoda", name: { en: "Pagoda", es: "Pagoda" }, note: { en: "Snow and mist", es: "Nieve y niebla" } },
  { world: "field", name: { en: "Meadow", es: "Pradera" }, note: { en: "Clouds and pollen", es: "Nubes y polen" } },
  { world: "castle", name: { en: "Castle", es: "Castillo" }, note: { en: "Embers in the dark", es: "Brasas en la oscuridad" }, project: "castle-environment-mockup" },
];
