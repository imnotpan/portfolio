import type { MetadataRoute } from "next";
import { absoluteUrl } from "./lib/site";

export const dynamic = "force-static";

/** Search and answer engines, named one by one so nobody has to guess that they are welcome. */
const engines = [
  "Googlebot", "Bingbot", "Applebot", "DuckDuckBot",
  "Claude-SearchBot", "Claude-User", "ClaudeBot",
  "OAI-SearchBot", "ChatGPT-User", "GPTBot",
  "PerplexityBot", "Perplexity-User", "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: engines, allow: "/" },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
