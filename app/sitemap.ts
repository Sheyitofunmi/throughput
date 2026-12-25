import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url },
    ...site.projectOrder.map((slug) => ({ url: `${site.url}/work/${slug}` })),
  ];
}
