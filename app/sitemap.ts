import type { MetadataRoute } from "next";
import { meta } from "@/lib/content";

// Single-page site for now — anchors aren't crawled separately, but the
// homepage is the canonical URL. Add per-locale routes here when Arabic
// ships.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: meta.siteUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
