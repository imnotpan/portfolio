import type { Locale } from "./site";

/** Copy for the home page. Plain, first person, and only facts that are on the site or public.
 * Who Jere Klein is comes from Spotify Wrapped 2026, for Chile: third of all artists and first of the Chilean ones, with 512
 * million plays (theclinic.cl/2026/12/02/spotify-wrapped-2026-chile-ranking and radioagricultura.cl, December 2, 2026). */
export const homeCopy = {
  en: {
    hero: {
      title: "Pixel art &\u00a0animation",
      who: "I’m Kevin Medina, also known as IMNOTAPAN.",
      lead: "I draw characters and worlds for games, brands and music, and I make them move.",
      reel: "Watch the reel",
      reels: { games: "Games", brands: "Brands & music" },
      contact: "Write to me",
    },
    dialog: { close: "Close" },
    work: {
      title: "Work",
      now: "Now on two Steam games:",
      and: "and",
      watch: "Watch",
      see: "See the project",
    },
    deck: {
      title: "My characters",
      does: "What it does",
      moves: { idle: "Idle", run: "Run", jump: "Jump", attack: "Attack", attack2: "Attack 2", attack3: "Attack 3", dash: "Dash", charge: "Charge", bite: "Bite", energy: "Energy", victory: "Victory", dodge: "Dodge", hurt: "Hurt", die: "Fall", notes: "Take notes", look: "Check", alert: "Alert", appear: "Appear", walk: "Walk", nod: "Nod" },
      names: { gunner: "Dimitri", knight: "Knight", paladin: "Paladin", princess: "Princess", engineer: "Engineer", wolf: "Wolf", shaman: "Shaman", boss: "Goblin King", cowboy: "Cowboy", judge: "Judge", lizard: "Lizard", orc: "Orc", rat: "Lab rat", goblin: "Goblin", fox: "Fox", bouncer: "Bouncer", hood: "Red hood", bull: "Bull", beaver: "Beaver" },
    },
    studio: {
      title: "Adscadia",
      lead: "My game studio, for brands and artists",
      visit: "Go to adscadia.com",
      jere: "The game for Jere Klein, Chile’s most-streamed local artist of 2026",
      video: "Gameplay of the official Jere Klein mobile game by Adscadia",
    },
    contact: {
      title: "Write to me",
      lead: "I’m open for freelance work. Tell me about the game, the song or the campaign. Two lines and a reference are enough to start.",
    },
  },
  es: {
    hero: {
      title: "Pixel art y\u00a0animación",
      who: "Soy Kevin Medina, también conocido como IMNOTAPAN.",
      lead: "Dibujo personajes y mundos para juegos, marcas y música, y los hago moverse.",
      reel: "Ver el reel",
      reels: { games: "Juegos", brands: "Marcas y música" },
      contact: "Escríbeme",
    },
    dialog: { close: "Cerrar" },
    work: {
      title: "Trabajos",
      now: "Ahora trabajo en dos juegos de Steam:",
      and: "y",
      watch: "Ver video",
      see: "Ver proyecto",
    },
    deck: {
      title: "Mis personajes",
      does: "Lo que hace",
      moves: { idle: "Reposo", run: "Correr", jump: "Salto", attack: "Ataque", attack2: "Ataque 2", attack3: "Ataque 3", dash: "Impulso", charge: "Carga", bite: "Mordida", energy: "Energía", victory: "Victoria", dodge: "Esquivar", hurt: "Golpe", die: "Caer", notes: "Anotar", look: "Revisar", alert: "Aviso", appear: "Aparecer", walk: "Caminar", nod: "Cabecear" },
      names: { gunner: "Dimitri", knight: "Caballero", paladin: "Paladín", princess: "Princesa", engineer: "Ingeniero", wolf: "Lobo", shaman: "Chamán", boss: "Rey goblin", cowboy: "Vaquero", judge: "Juez", lizard: "Lagarto", orc: "Orco", rat: "Rata", goblin: "Goblin", fox: "Zorro", bouncer: "Bouncer", hood: "Caperuza", bull: "Toro", beaver: "Castor" },
    },
    studio: {
      title: "Adscadia",
      lead: "Mi estudio de juegos para marcas y artistas",
      visit: "Ir a adscadia.com",
      jere: "El juego de Jere Klein, el artista chileno más escuchado en Chile en 2026",
      video: "Partida del juego móvil oficial de Jere Klein, hecho por Adscadia",
    },
    contact: {
      title: "Escríbeme",
      lead: "Estoy tomando proyectos freelance. Cuéntame del juego, la canción o la campaña. Con dos líneas y una referencia basta para partir.",
    },
  },
} satisfies Record<Locale, unknown>;

export type HomeCopy = (typeof homeCopy)["en"];
