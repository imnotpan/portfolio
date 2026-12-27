import { services } from "../data/services";
import { showcases, type Showcase } from "../data/showcases";
import type { CaseStudy } from "../data/work";
import { getMedia } from "./media";
import { absoluteUrl, artistName, contactEmail, localePath, personJsonLd, siteName, siteUrl, socialProfiles, type Locale } from "./site";

/**
 * Shared schema.org nodes. Every page links back to the same Person and
 * ProfessionalService by @id, so search engines and AI answer engines resolve
 * IMNOTAPAN, Kevin Medina and the services to one entity.
 */
export const studioId = `${siteUrl}/#studio`;

export function professionalServiceJsonLd(locale: Locale = "en") {
  return {
    "@type": "ProfessionalService",
    "@id": studioId,
    name: `${siteName} — ${artistName}`,
    alternateName: [siteName, `${artistName} Pixel Art`],
    description:
      locale === "es"
        ? "Estudio freelance de pixel art y animación de Kevin Medina (Chile): sprites, tilesets y escenarios para videojuegos, y videoclips animados en pixel art."
        : "Freelance pixel art and animation studio of Kevin Medina (Chile): sprites, tilesets and environments for games, and animated pixel art music videos.",
    url: siteUrl,
    image: absoluteUrl("/og-image.png"),
    logo: absoluteUrl("/icon.png"),
    email: contactEmail,
    founder: { "@id": personJsonLd["@id"] },
    address: { "@type": "PostalAddress", addressCountry: "CL" },
    areaServed: "Worldwide",
    knowsLanguage: ["en", "es"],
    sameAs: socialProfiles,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: locale === "es" ? "Servicios de pixel art" : "Pixel art services",
      itemListElement: [...services, ...showcases].map((service) => ({
        "@type": "Offer",
        itemOffered: serviceJsonLd(service.slug, locale, false),
      })),
    },
  };
}

/** One Service node; `withProvider` is off inside the catalog to avoid a cycle. */
export function serviceJsonLd(slug: (typeof services)[number]["slug"] | Showcase["slug"], locale: Locale, withProvider = true) {
  const service = [...services, ...showcases].find((item) => item.slug === slug)!;
  const url = absoluteUrl(localePath(locale, `/${service.slug}`));
  return {
    "@type": "Service",
    "@id": `${url}#service`,
    name: service.name[locale],
    serviceType: service.name.en,
    description: service.description[locale],
    url,
    areaServed: "Worldwide",
    ...(withProvider ? { provider: { "@id": studioId }, brand: { "@id": studioId } } : {}),
  };
}

/** VideoObject for a case study with a YouTube video. */
export function videoJsonLd(study: CaseStudy, locale: Locale) {
  if (!study.youtubeId) return undefined;
  const thumb = getMedia(`youtube/${study.youtubeId}`).src;
  return {
    "@type": "VideoObject",
    "@id": `${absoluteUrl(localePath(locale, `/work/${study.slug}`))}#video`,
    name: study.title,
    description: study.summary[locale],
    thumbnailUrl: absoluteUrl(thumb),
    embedUrl: `https://www.youtube.com/embed/${study.youtubeId}`,
    contentUrl: `https://www.youtube.com/watch?v=${study.youtubeId}`,
    url: absoluteUrl(localePath(locale, `/work/${study.slug}`)),
    ...(study.uploadDate ? { uploadDate: study.uploadDate } : {}),
    creator: { "@id": personJsonLd["@id"] },
  };
}
