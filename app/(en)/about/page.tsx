import { AboutPage } from "../../components/AboutPage";
import { pageMetadata } from "../../lib/site";

export const metadata = pageMetadata({
  locale: "en",
  path: "/about",
  title: "About Kevin Medina — Pixel Artist & Animator | IMNOTAPAN",
  description:
    "Chilean pixel artist and animator, trained as a computer engineer. Music videos with 27M+ combined views, two Steam games in progress and his own studio, Adscadia.",
  type: "profile",
});

export default function Page() {
  return <AboutPage locale="en" />;
}
