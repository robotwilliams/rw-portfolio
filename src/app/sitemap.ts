import { getAllPortfolioProjects } from "@/lib/markdown";
import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const projects = getAllPortfolioProjects().map(({ slug }) => `/work/${slug}`);
  return ["/", "/about", "/work", "/services", "/contact", "/privacy", ...projects].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
