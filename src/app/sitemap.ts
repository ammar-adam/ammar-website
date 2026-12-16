import type { MetadataRoute } from "next";
import { siteUrl } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/airport"].map(path => ({ url: new URL(path, siteUrl).href }));
}
