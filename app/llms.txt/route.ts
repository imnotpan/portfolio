import { services } from "../data/services";
import { caseStudies } from "../data/work";
import { absoluteUrl, artistName, contactEmail, localePath, personJsonLd, siteName, socialLinks } from "../lib/site";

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
    "- Role: freelance pixel artist and animator (games, brands and music).",
    "- Games: background and tileset artist on Hayaku! Island of Darkness (Steam); artist and animator on Rock Bottom (Steam).",
    "- Music videos: Minina by Carre & Spreen (26M+ views on YouTube), Esa Noche by Marcianeke (1.3M+), Esencia by Le'Kays (60K+).",
    "- Film: pixel art intro for the digital film “Que Mierda es Esto” by Rodi Garrido, covered by CNN Chile, La Cuarta and AS Chile.",
    "- Deliverables: engine-ready sprite sheets, layered .aseprite / .png, and GIF or MP4 in 16:9, 9:16 and 1:1. Usage rights agreed in every brief.",
    "- Main tool: Aseprite.",
    `- Contact: ${contactEmail}`,
    "",
    "## Services",
    "",
    ...services.map((service) => `- [${service.name.en}](${link(`/${service.slug}`)}): ${service.description.en}`),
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
