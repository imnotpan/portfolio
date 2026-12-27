import Link from "next/link";
import { SiteNav } from "./SiteNav";
import { copy } from "../lib/copy";
import { localePath, type Locale } from "../lib/site";

type SiteHeaderProps = {
  locale: Locale;
  /** Same page in the other language. */
  alternatePath: string;
};

/** Inline links on desktop, a dropdown menu on phones. */
export function SiteHeader({ locale, alternatePath }: SiteHeaderProps) {
  const t = copy[locale].nav;
  const home = localePath(locale, "/");

  return (
    <header className="site-header">
      <a className="skip-link" href="#main">{t.skip}</a>
      <Link className="brand" href={home}>
        <span className="brand-name">[kevin medina]</span>
        <span className="brand-alias">aka IMNOTAPAN</span>
      </Link>

      <SiteNav label={locale === "en" ? "Menu" : "Menú"}>
        <Link className="nav-work" href={`${home}#work`}>{t.work}</Link>
        <Link href={`${home}#characters`}>{t.play}</Link>
        <Link href={`${home}#adscadia`}>Adscadia</Link>
        <Link href={localePath(locale, "/about")}>{t.about}</Link>
        <Link className="lang-link" href={alternatePath} hrefLang={locale === "en" ? "es" : "en"} lang={locale === "en" ? "es" : "en"}>
          <span aria-hidden="true">{t.languageShort}</span>
          <span className="sr-only">{t.language}</span>
        </Link>
        <Link className="nav-contact" href={`${home}#contact`}>{t.contact}</Link>
      </SiteNav>
    </header>
  );
}
