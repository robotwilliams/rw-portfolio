import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

// Admin pages stay open so Google can read that they ask not to be listed
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/admin" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
