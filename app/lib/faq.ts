import type { Locale } from "./site";

/** What studios ask before writing. Shown on the About page, in its FAQPage schema and in llms.txt. */
export const faq: Record<Locale, { q: string; a: string }[]> = {
  en: [
    { q: "Who is IMNOTAPAN?", a: "I’m Kevin Medina, a pixel artist and animator from Chile. IMNOTAPAN is the name I sign with. I also run a game studio, Adscadia." },
    { q: "What can you make for a game?", a: "Playable characters, enemies and bosses with their full animation sets, modular tilesets, parallax backgrounds in separate layers, game UI and gameplay mockups. The home page shows 19 of my characters and 71 animations, among them a boss, the Goblin King, with three attacks, a run and a death." },
    { q: "Has your work reached a big audience?", a: "Minina, by Carre & Spreen, passed 26 million views on YouTube, and Esa Noche, by Marcianeke, passed 1.3 million. My intro for the digital film Que Mierda es Esto, by Rodi Garrido, was covered by CNN Chile." },
    { q: "What files do I get?", a: "Sprite sheets ready for the engine, layered .aseprite and .png files, and GIF or MP4 in 16:9, 9:16 and 1:1. We agree usage rights in every brief." },
    { q: "Can you build the whole game?", a: "Yes, with my studio, Adscadia. We made the official Jere Klein mobile game, out on iPhone and Android since December 11, 2026." },
    { q: "Are you available for hire?", a: "Yes, freelance or on contract, for game studios, brands and musicians anywhere. I work remotely, in English or Spanish. Write to contact@imnotapan.com, or to el__pan on Discord, with what you need, a rough deadline and a reference or two." },
  ],
  es: [
    { q: "¿Quién es IMNOTAPAN?", a: "Soy Kevin Medina, artista de pixel art y animador de Chile. Firmo como IMNOTAPAN. También dirijo un estudio de juegos, Adscadia." },
    { q: "¿Qué puedes hacer para un juego?", a: "Personajes jugables, enemigos y jefes con todas sus animaciones, tilesets modulares, fondos con parallax en capas separadas, interfaz y mockups de gameplay. En la portada hay 19 personajes míos y 71 animaciones, entre ellos un jefe, el Rey goblin, con tres ataques, carrera y muerte." },
    { q: "¿Tu trabajo ha llegado a mucha gente?", a: "Minina, de Carre & Spreen, superó los 26 millones de reproducciones en YouTube, y Esa Noche, de Marcianeke, los 1,3 millones. Mi intro para la película digital Que Mierda es Esto, de Rodi Garrido, salió en CNN Chile." },
    { q: "¿Qué archivos recibo?", a: "Sprite sheets listos para el motor, archivos .aseprite y .png por capas, y GIF o MP4 en 16:9, 9:16 y 1:1. Los derechos de uso se acuerdan en cada brief." },
    { q: "¿Puedes hacer el juego completo?", a: "Sí, con mi estudio, Adscadia. Hicimos el juego móvil oficial de Jere Klein, disponible en iPhone y Android desde el 11 de diciembre de 2026." },
    { q: "¿Se te puede contratar?", a: "Sí, freelance o por contrato, para estudios, marcas y músicos de cualquier país. Trabajo a distancia, en español o inglés. Escríbeme a contact@imnotapan.com, o a el__pan en Discord, con lo que necesitas, un plazo aproximado y una o dos referencias." },
  ],
};
