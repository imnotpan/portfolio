import type { Locale } from "../lib/site";
import type { CaseStudy, Localized } from "./work";

/**
 * Service pages: one per search intent the portfolio can prove with shipped
 * work. Every claim here already appears in a case study or the contact copy;
 * don't add rates, turnaround times or availability without the owner.
 */
export type Service = {
  slug: "game-pixel-art" | "pixel-art-music-videos";
  /** Short name for breadcrumbs and links. */
  name: Localized;
  title: Localized;
  description: Localized;
  kicker: Localized;
  h1: Localized;
  lead: Localized;
  how: Record<Locale, string[]>;
  makes: Record<Locale, string[]>;
  formats: Localized;
  /** Case studies shown on the page, strongest first. */
  cases: string[];
  /** Process stills taken from those cases. */
  stills: string[];
  hero: { image?: string; youtubeId?: string };
};

export const services: Service[] = [
  {
    slug: "game-pixel-art",
    name: { en: "Pixel art for games", es: "Pixel art para videojuegos" },
    title: {
      en: "Freelance Game Pixel Artist for Hire: Characters & Bosses",
      es: "Pixel art para videojuegos: personajes, jefes y fondos",
    },
    description: {
      en: "Freelance pixel artist for hire, for indie games: animated characters, bosses, tilesets and parallax backgrounds. See 19 characters move, one animation at a time.",
      es: "Pixel artist freelance para juegos indie: personajes animados, jefes, tilesets y fondos con parallax. En la portada se ven todas las animaciones de 19 personajes.",
    },
    kicker: { en: "Game art · for hire", es: "Arte de juego · freelance" },
    h1: { en: "Pixel art for games: characters, bosses and worlds.", es: "Pixel art para videojuegos: personajes, jefes y mundos." },
    lead: {
      en: "I’m a freelance pixel artist for hire, for indie and mobile game studios. I design and animate characters, enemies and bosses, and I draw the tilesets and parallax backgrounds they live in. I’m working on two Steam games right now: artist and animator on Rock Bottom, and tileset and background artist on Hayaku! Island of Darkness. My studio, Adscadia, made the official Jere Klein mobile game, out now on iPhone and Android.",
      es: "Soy pixel artist freelance para estudios de juegos indie y móviles. Diseño y animo personajes, enemigos y jefes, y dibujo los tilesets y fondos con parallax donde viven. Ahora trabajo en dos juegos de Steam: artista y animador en Rock Bottom, y artista de tiles y fondos en Hayaku! Island of Darkness. Mi estudio, Adscadia, hizo el juego oficial de Jere Klein, ya disponible en iPhone y Android.",
    },
    how: {
      en: [
        "Most of my game work starts from a gameplay screen, not a single asset. A mockup fixes character scale, palette and terrain readability before anything gets animated. That is the approach behind the Celtic, Castle, Western and Platform Goblin mockups below.",
        "Backgrounds are delivered in separate layers, from sky to foreground, so the team can set the parallax and swap pieces inside the engine without asking for a new export.",
        "For characters, enemies and bosses I design and animate the whole set: idle, run, attack, hit and death. You can check the timing on the home page: there are 19 characters and 72 animations there, among them a boss, the Goblin King, with three attacks, a run and a death. You get engine-ready sprite sheets and the layered .aseprite source.",
        "Projects range from full art direction (Nuclear Dome: characters, enemy roster, weapons, UI and a domed arena) to one character with skins, menus and levels (Anomaly Rat).",
      ],
      es: [
        "Casi todo mi trabajo para juegos parte de una pantalla de gameplay, no de un asset suelto. Un mockup fija la escala de los personajes, la paleta y la lectura del terreno antes de animar nada: es el enfoque detrás de los mockups Celtic, Castle, Western y Platform Goblin.",
        "Los fondos van en capas separadas, del cielo al primer plano, para que el equipo ajuste el parallax y cambie piezas dentro del motor sin pedir otra exportación.",
        "En personajes, enemigos y jefes diseño y animo el set completo: reposo, carrera, ataque, daño y muerte. Los tiempos se pueden revisar en la portada: hay 19 personajes y 72 animaciones, entre ellos un jefe, el Rey goblin, con tres ataques, carrera y muerte. Entrego sprite sheets listos para el motor y el archivo .aseprite por capas.",
        "Los proyectos van desde la dirección de arte completa (Nuclear Dome: personajes, enemigos, armas, interfaz y una arena bajo una cúpula) hasta un personaje con skins, menús y niveles (Anomaly Rat).",
      ],
    },
    makes: {
      en: ["Character sprites & animation", "Enemy & boss animation", "Modular tilesets", "Parallax backgrounds", "Game UI", "Gameplay mockups"],
      es: ["Sprites y animación de personajes", "Animación de enemigos y jefes", "Tilesets modulares", "Fondos con parallax", "Interfaz de juego", "Mockups de gameplay"],
    },
    formats: {
      en: "Engine-ready sprite sheets, layered .aseprite / .png",
      es: "Sprite sheets listos para el motor, .aseprite / .png por capas",
    },
    cases: [
      "nuclear-dome-sci-fi-world",
      "rat-character-world-mockup",
      "tiny-golf-game-art",
      "castle-environment-mockup",
      "celtic-fantasy-world",
      "platform-goblin-game-world",
      "western-world-environment-art",
      "paladinko-game-art-mockup",
      "ufo-grab-arcade-game-mockup",
    ],
    stills: ["/images/static/img/Mockups/PLATFORM GOBLIN.png", "/images/static/img/pixel/nuclear_dome/img_5.png", "/images/static/img/pixel/nuclear_dome/img_7.png"],
    hero: { image: "/images/static/img/Mockups/WesternMockup.png" },
  },
  {
    slug: "pixel-art-music-videos",
    name: { en: "Pixel art music videos", es: "Videoclips en pixel art" },
    title: {
      en: "Pixel Art Music Videos & Animation | Kevin Medina, IMNOTAPAN",
      es: "Videoclips en pixel art y animación | Kevin Medina, IMNOTAPAN",
    },
    description: {
      en: "Animated pixel art music videos for artists and labels: Minina by Carre & Spreen (26M+ views), Esa Noche by Marcianeke (1.3M+). GIF or MP4 in 16:9, 9:16 and 1:1.",
      es: "Videoclips animados en pixel art para artistas y sellos: Minina de Carre & Spreen (26M+ vistas) y Esa Noche de Marcianeke (1,3M+). GIF o MP4 en 16:9, 9:16 y 1:1.",
    },
    kicker: { en: "Animation · music", es: "Animación · música" },
    h1: { en: "Pixel art music videos.", es: "Videoclips en pixel art." },
    lead: {
      en: "Animated pixel art music videos for artists and labels — Minina by Carre & Spreen passed 26 million views on YouTube, and Esa Noche by Marcianeke 1.3 million.",
      es: "Videoclips animados en pixel art para artistas y sellos: Minina de Carre & Spreen superó los 26 millones de reproducciones en YouTube y Esa Noche de Marcianeke, 1,3 millones.",
    },
    how: {
      en: [
        "Each video is built as a small pixel world around the track: a main scene, sprites of the artists and short animated sequences that carry the song from start to finish. Minina is one detailed isometric bedroom; Esencia travels from a forest road to space stations and neon grids.",
        "Scenes are drawn so that every frame also works as a still, so the cover art, key art and social media pieces come out of the same files as the video.",
        "The animation is delivered as GIF or MP4 in 16:9, 9:16 and 1:1, so one piece covers YouTube, vertical video and the release cover. Usage rights are agreed in every brief.",
        "The same approach works beyond music: the pixel art intro for the digital film “Que Mierda es Esto” (Rodi Garrido) was featured by CNN Chile, La Cuarta and AS Chile.",
      ],
      es: [
        "Cada video se construye como un pequeño mundo en pixel art alrededor de la canción: una escena principal, sprites de los artistas y secuencias animadas que la acompañan de principio a fin. Minina es una habitación isométrica detallada; Esencia viaja de un camino entre árboles a estaciones espaciales y cuadrículas de neón.",
        "Las escenas se dibujan para que cada cuadro funcione también como imagen fija, así la portada, el key art y las piezas para redes salen de los mismos archivos que el video.",
        "La animación se entrega en GIF o MP4 en 16:9, 9:16 y 1:1, para que una sola pieza cubra YouTube, video vertical y la portada del lanzamiento. Los derechos de uso se acuerdan en cada brief.",
        "El mismo enfoque funciona fuera de la música: la intro en pixel art de la película digital “Que Mierda es Esto” (Rodi Garrido) fue destacada por CNN Chile, La Cuarta y AS Chile.",
      ],
    },
    makes: {
      en: ["Animated scenes", "Sprites of the artists", "Isometric environments", "Cover & key art", "Stills for social media"],
      es: ["Escenas animadas", "Sprites de los artistas", "Escenarios isométricos", "Portada y key art", "Piezas para redes"],
    },
    formats: { en: "GIF or MP4 · 16:9, 9:16 and 1:1", es: "GIF o MP4 · 16:9, 9:16 y 1:1" },
    cases: ["minina-carre-spreen-music-video", "esa-noche-marcianeke-music-video", "esencia-lekays-music-video", "zapping-rodi-garrido-film-intro"],
    stills: ["/images/static/img/pixel/minina/img_3.png", "/images/static/img/pixel/esencia/img_4.png", "/images/static/img/pixel/minina/img_4.png"],
    hero: { youtubeId: "oE2rfyhIsuk" },
  },
];

export function getService(slug: string) {
  return services.find((service) => service.slug === slug);
}

/** The service a case study belongs to, for breadcrumbs. Film intros and event posters fit neither. */
export function serviceFor(study: CaseStudy) {
  if (study.category === "environments" || study.category === "mockups") return getService("game-pixel-art");
  if (study.category === "animation" && study.kind.en === "Music video") return getService("pixel-art-music-videos");
  return undefined;
}
