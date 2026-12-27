import { ShowcasePage, showcaseMetadata } from "../../components/ShowcasePage";
import { getShowcase } from "../../data/showcases";

const showcase = getShowcase("boss-and-enemy-sprites");

export const metadata = showcaseMetadata(showcase, "en");

export default function Page() {
  return <ShowcasePage showcase={showcase} locale="en" />;
}
