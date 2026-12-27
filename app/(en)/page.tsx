import { HomePage } from "../components/HomePage";
import { pageMetadata } from "../lib/site";

export const metadata = pageMetadata({
  locale: "en",
  path: "/",
  title: "Kevin Medina — Freelance Pixel Artist & Animator | IMNOTAPAN",
  description:
    "Freelance pixel artist & animator for hire: characters, bosses, tilesets and parallax backgrounds for games, and pixel art music videos (26M+ views on Minina).",
});

export default function Page() {
  return <HomePage locale="en" />;
}
