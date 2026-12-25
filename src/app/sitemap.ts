import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  // Project pages stay out on purpose so search focuses on the main pages
  return ["/", "/about", "/work", "/services", "/videos", "/contact", "/privacy"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
