import Link from "next/link";
import { adscadia } from "../lib/adscadia";
import { copy } from "../lib/copy";
import { faq } from "../lib/faq";
import { absoluteUrl, contactEmail, contentUpdated, localePath, mailto, personJsonLd, socialLinks, steamHayakuUrl, steamRockBottomUrl, type Locale } from "../lib/site";
import { Backdrop } from "./Backdrop";
import { Career } from "./Career";
import { Footer } from "./Footer";
import { JsonLd } from "./JsonLd";
import { PixelArt } from "./PixelArt";
import { DiscordKey, InstagramKey, MailKey } from "./Reach";
import { SiteHeader } from "./SiteHeader";

const content = {
  en: {
    title: "Pixel artist and animator",
    lead: (
      <>
        I’m <strong>Kevin Medina</strong> (<strong>IMNOTAPAN</strong>), a freelance pixel artist from Chile. I make characters, worlds and animation for <strong>games, music videos and brands</strong>, from first sketch to engine-ready files.
      </>
    ),
    bioTitle: "Bio",
    bio: [
      <>
        I’m working on two Steam games, <a href={steamRockBottomUrl} target="_blank" rel="noopener noreferrer">Rock Bottom</a> and <a href={steamHayakuUrl} target="_blank" rel="noopener noreferrer">Hayaku!</a>, and I run <a href={adscadia.url} target="_blank" rel="noopener noreferrer">Adscadia</a>, the studio behind the official Jere Klein mobile game.
      </>,
      <>
        My animation is in music videos and productions with more than <strong>27 million combined views</strong>. I studied Computer Engineering, so the files arrive the way a dev team needs them.
      </>,
    ],
    facts: [
      ["Based in", "Chile · remote worldwide"],
      ["Languages", "Spanish · English"],
      ["Tools", "Aseprite · Unity · GameMaker"],
      ["Education", "Computer Engineering"],
    ],
    faqTitle: "Before you write",
    contactTitle: "Got a project?",
    contactLead: "Send me a short brief: what you need, a rough deadline and a few references.",
    cta: "Start a project",
    work: "See the work",
  },
  es: {
    title: "Artista de pixel art y animador",
    lead: (
      <>
        Soy <strong>Kevin Medina</strong> (<strong>IMNOTAPAN</strong>), artista de pixel art freelance desde Chile. Creo personajes, mundos y animación para <strong>videojuegos, videoclips y marcas</strong>, desde el primer boceto hasta archivos listos para el motor.
      </>
    ),
    bioTitle: "Bio",
    bio: [
      <>
        Trabajo en dos juegos de Steam, <a href={`${steamRockBottomUrl}?l=spanish`} target="_blank" rel="noopener noreferrer">Rock Bottom</a> y <a href={`${steamHayakuUrl}?l=spanish`} target="_blank" rel="noopener noreferrer">Hayaku!</a>, y dirijo <a href={adscadia.url} target="_blank" rel="noopener noreferrer">Adscadia</a>, el estudio que hizo el juego móvil oficial de Jere Klein.
      </>,
      <>
        Mi animación está en videoclips y producciones que suman más de <strong>27 millones de reproducciones</strong>. Estudié Ingeniería Civil Informática, así que los archivos llegan como los necesita un equipo de desarrollo.
      </>,
    ],
    facts: [
      ["Desde", "Chile · remoto a todo el mundo"],
      ["Idiomas", "Español · Inglés"],
      ["Herramientas", "Aseprite · Unity · GameMaker"],
      ["Estudios", "Ingeniería Civil Informática"],
    ],
    faqTitle: "Antes de escribirme",
    contactTitle: "¿Tienes un proyecto?",
    contactLead: "Envíame un brief corto: qué necesitas, un plazo aproximado y algunas referencias.",
    cta: "Hablemos de tu proyecto",
    work: "Ver el trabajo",
  },
};

export function AboutPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const c = content[locale];
  const url = absoluteUrl(localePath(locale, "/about"));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "ProfilePage", url, inLanguage: locale, dateModified: contentUpdated, mainEntity: personJsonLd },
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              inLanguage: locale,
              mainEntity: faq[locale].map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
            },
          ],
        }}
      />
      <SiteHeader locale={locale} alternatePath={localePath(locale === "en" ? "es" : "en", "/about")} />
      <Backdrop world="dome" />
      <main id="main" className="about">
        <section className="about-hero" aria-labelledby="about-title">
          <figure className="about-portrait card">
            <div className="about-photo">
              <PixelArt src="/Yo.jpeg" alt={locale === "es" ? "Retrato de Kevin Medina" : "Portrait of Kevin Medina"} sizes="(max-width: 860px) 92vw, 440px" priority />
              <PixelArt src="/images/static/ICON.png" alt="" className="about-badge" />
            </div>
          </figure>

          <div className="about-intro">
            <p className="kicker about-status">
              {t.about.kicker}
              <span>
                <span className="status-dot" aria-hidden="true" />
                {t.hero.status}
              </span>
            </p>
            <h1 id="about-title">{c.title}</h1>
            <p className="about-lead">{c.lead}</p>
            <div className="button-row">
              <MailKey locale={locale} className="button button-primary" href={mailto(t.contact.subject, t.contact.body)}>{c.cta} ▶</MailKey>
              <Link className="button button-ghost" href={`${localePath(locale, "/")}#work`}>{c.work}</Link>
            </div>
          </div>
        </section>

        <section className="about-band" aria-labelledby="about-bio">
          <div className="about-bio">
            <h2 id="about-bio" className="about-label">{c.bioTitle}</h2>
            {c.bio.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <div className="card about-profile">
            <h2 className="sr-only">{t.about.facts}</h2>
            <dl className="card-fields about-facts">
              {c.facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Career locale={locale} />

        <section className="about-credits" id="faq" aria-labelledby="faq-title">
          <h2 id="faq-title" className="about-section-title">{c.faqTitle}</h2>
          <div className="about-faq">
            {faq[locale].map(({ q, a }) => (
              <details key={q} name="faq">
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="contact about-contact" aria-labelledby="about-contact-title">
          <div className="contact-copy">
            <h2 id="about-contact-title">{c.contactTitle}</h2>
            <p className="contact-lead">{c.contactLead}</p>
          </div>
          <div className="card">
            <dl className="card-fields">
              <div>
                <dt>{t.contact.to}</dt>
                <dd>
                  <a href={mailto(t.contact.subject, t.contact.body)}>{contactEmail}</a>
                </dd>
              </div>
            </dl>
            <div className="card-actions">
              <MailKey locale={locale} className="button button-primary" href={mailto(t.contact.subject, t.contact.body)}>{t.contact.send}</MailKey>
              <DiscordKey locale={locale} className="button button-ghost" />
              <InstagramKey className="button button-ghost" />
            </div>
            <p className="about-links">
              {socialLinks.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer me">
                  {link.label} ↗
                </a>
              ))}
            </p>
          </div>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
