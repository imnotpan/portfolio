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
      title: "Selected work",
      now: "Now on two Steam games:",
      and: "and",
      watch: "Watch",
      see: "See the project",
    },
    deck: {
      title: "My characters",
      does: "What it does",
      places: "Backgrounds",
      world: "World:",
      worlds: { dome: "Dome", castle: "Castle", nova: "Beach", western: "Desert", field: "Meadow", pagoda: "Snow", forest: "Bamboo" },
      moves: { idle: "Idle", run: "Run", jump: "Jump", attack: "Attack", attack2: "Attack 2", attack3: "Attack 3", dash: "Dash", charge: "Charge", bite: "Bite", energy: "Energy", victory: "Victory", dodge: "Dodge", hurt: "Hurt", die: "Fall", notes: "Take notes", look: "Check", alert: "Alert", appear: "Appear", walk: "Walk", nod: "Nod" },
      names: { gunner: "Dimitri", knight: "Knight", paladin: "Paladin", princess: "Princess", engineer: "Engineer", wolf: "Wolf", shaman: "Shaman", boss: "Goblin King", cowboy: "Cowboy", judge: "Judge", lizard: "Lizard", orc: "Orc", rat: "Lab rat", goblin: "Goblin", fox: "Fox", bouncer: "Bouncer", hood: "Red hood", bull: "Bull", beaver: "Beaver" },
    },
    gallery: { title: "More work" },
    studio: {
      title: "Adscadia",
      say: "Adscadia, my game studio",
      lead: "My game studio. We make games for brands and artists, from the first sketch to the app stores.",
      visit: "adscadia.com",
      jere: {
        title: "Jere Klein, the official game",
        who: "Chile’s most-streamed local artist of 2026",
        line: "512M+ plays on Spotify in the country. The game: 11,000+ players and 4.9 on Google Play in its first week.",
        video: "Gameplay of the official Jere Klein mobile game by Adscadia",
      },
      skate: {
        title: "Skate Rush",
        line: "Pixel art demo for a made-up drink brand. It runs in the browser.",
        play: "Play it",
        video: "Title screen of Skate Rush, a pixel art skate game by Adscadia",
      },
      appStore: "App Store",
      googlePlay: "Google Play",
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
      title: "Trabajos destacados",
      now: "Ahora trabajo en dos juegos de Steam:",
      and: "y",
      watch: "Ver video",
      see: "Ver proyecto",
    },
    deck: {
      title: "Mis personajes",
      does: "Lo que hace",
      places: "Fondos",
      world: "Mundo:",
      worlds: { dome: "Domo", castle: "Castillo", nova: "Playa", western: "Desierto", field: "Pradera", pagoda: "Nieve", forest: "Bambú" },
      moves: { idle: "Reposo", run: "Correr", jump: "Salto", attack: "Ataque", attack2: "Ataque 2", attack3: "Ataque 3", dash: "Impulso", charge: "Carga", bite: "Mordida", energy: "Energía", victory: "Victoria", dodge: "Esquivar", hurt: "Golpe", die: "Caer", notes: "Anotar", look: "Revisar", alert: "Aviso", appear: "Aparecer", walk: "Caminar", nod: "Cabecear" },
      names: { gunner: "Dimitri", knight: "Caballero", paladin: "Paladín", princess: "Princesa", engineer: "Ingeniero", wolf: "Lobo", shaman: "Chamán", boss: "Rey goblin", cowboy: "Vaquero", judge: "Juez", lizard: "Lagarto", orc: "Orco", rat: "Rata", goblin: "Goblin", fox: "Zorro", bouncer: "Bouncer", hood: "Caperuza", bull: "Toro", beaver: "Castor" },
    },
    gallery: { title: "Otros trabajos" },
    studio: {
      title: "Adscadia",
      say: "Adscadia, mi estudio de juegos",
      lead: "Mi estudio de juegos. Hacemos juegos para marcas y artistas, desde el primer boceto hasta las tiendas de apps.",
      visit: "adscadia.com",
      jere: {
        title: "Jere Klein, el juego oficial",
        who: "El artista chileno más escuchado en Chile en 2026",
        line: "Más de 512 millones de reproducciones en Spotify en el país. El juego: 11.000+ jugadores y 4,9 en Google Play en su primera semana.",
        video: "Partida del juego móvil oficial de Jere Klein, hecho por Adscadia",
      },
      skate: {
        title: "Skate Rush",
        line: "Demo en pixel art para una bebida inventada. Se juega en el navegador.",
        play: "Jugar",
        video: "Pantalla de inicio de Skate Rush, juego de skate en pixel art de Adscadia",
      },
      appStore: "App Store",
      googlePlay: "Google Play",
    },
    contact: {
      title: "Escríbeme",
      lead: "Estoy tomando proyectos freelance. Cuéntame del juego, la canción o la campaña. Con dos líneas y una referencia basta para partir.",
    },
  },
} satisfies Record<Locale, unknown>;

export type HomeCopy = (typeof homeCopy)["en"];
