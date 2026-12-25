import type { MetadataRoute } from "next";
import { siteUrl } from "@webapp/seo";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Google-Extended"], allow: "/" },
    ],
    sitemap: [`${base}/sitemap.xml`, `${base}/files/sitemap.xml`],
  };
}
