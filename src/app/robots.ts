import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

// Content requests stay open because Google needs them to draw the windows
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/admin"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
