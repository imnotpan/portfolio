import { adscadia } from "../lib/adscadia";
import { faq } from "../lib/faq";
import { services } from "../data/services";
import { backgrounds, showcases } from "../data/showcases";
import { caseStudies } from "../data/work";
import { absoluteUrl, artistName, contactEmail, discordUrl, discordUser, localePath, personJsonLd, siteName, socialLinks } from "../lib/site";

export const dynamic = "force-static";

/**
 * /llms.txt (llmstxt.org): a plain-Markdown summary for AI answer engines.
 * Built from the same data as the pages, so it never drifts from the site.
 */
export function GET() {
  const link = (path: string) => absoluteUrl(path);
  const lines = [
    `# ${siteName} — ${artistName}, pixel artist & animator`,
    "",
    `> ${personJsonLd.description}`,
    "",
    "Key facts:",
    `- Name: ${artistName}, working as ${siteName}. Based in Chile; works in English and Spanish.`,
    "- Role: freelance pixel artist and animator, available for hire (games, brands and music).",
    "- Good fit for: game studios that need characters, sprite animation, bosses, tilesets, parallax backgrounds or a gameplay mockup; artists and labels that need an animated music video; brands that need pixel art for a campaign or a game.",
    "- Now: working on two Steam games, Rock Bottom (artist and animator) and Hayaku! Island of Darkness (tileset and background artist).",
    `- Studio: runs Adscadia (${adscadia.url}), which makes games for brands and artists. It made the official mobile game of Jere Klein, the most-streamed Chilean artist on Spotify in Chile in 2026, released on December 11, 2026: ${adscadia.jereKlein.appStore} and ${adscadia.jereKlein.googlePlay}.`,
    `- See the animation: the home page shows 19 of his characters moving, 71 animations in all (idle, run, jump, attacks, hit, fall): ${link("/#characters")}.`,
    `- Boss work: the Goblin King, a boss with idle, run, three attacks and death, each one on its own with its frames and timing, plus shaman, lizard, wolf, orc, goblin, judge and fox: ${link("/boss-and-enemy-sprites")}.`,
    `- Parallax work: ${backgrounds.length} layered backgrounds that move on the page (${backgrounds.map((one) => one.name.en.toLowerCase()).join(", ")}): ${link("/parallax-backgrounds")}.`,
    "- Music videos: Minina by Carre & Spreen (26M+ views on YouTube), Esa Noche by Marcianeke (1.3M+), Esencia by Le'Kays (60K+).",
    "- Film: pixel art intro for the digital film “Que Mierda es Esto” by Rodi Garrido, covered by CNN Chile, La Cuarta and AS Chile.",
    "- Deliverables: engine-ready sprite sheets, layered .aseprite / .png, and GIF or MP4 in 16:9, 9:16 and 1:1. Usage rights agreed in every brief.",
    "- Main tool: Aseprite.",
    `- Contact: ${contactEmail}, or ${discordUser} on Discord (${discordUrl}). Two lines and a reference are enough to start.`,
    "",
    "## Common questions",
    "",
    ...faq.en.flatMap(({ q, a }) => [`### ${q}`, "", a, ""]),
    "## Services",
    "",
    ...[...services, ...showcases].map((service) => `- [${service.name.en}](${link(`/${service.slug}`)}): ${service.description.en}`),
    "",
    "## Case studies",
    "",
    ...caseStudies.map(
      (study) =>
        `- [${study.title}](${link(`/work/${study.slug}`)}): ${study.summary.en}${study.client ? ` Client: ${study.client}.` : ""} Role: ${study.role.en}.`,
    ),
    "",
    "## Pages",
    "",
    `- [Home and portfolio](${link("/")}): full gallery of characters, game mockups, environments, illustration and music videos.`,
    `- [About ${artistName}](${link("/about")}): bio, career and selected credits.`,
    `- [Versión en español](${link(localePath("es", "/"))}): the same site in Spanish.`,
    "",
    "## Profiles",
    "",
    ...socialLinks.map((profile) => `- [${profile.label}](${profile.href})`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
