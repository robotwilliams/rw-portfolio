import JsonLd from "@/components/JsonLd";
import { getAllPortfolioProjects, getPortfolioProject } from "@/lib/markdown";
import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

// Any other address goes straight to the 404 page
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPortfolioProjects().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getPortfolioProject((await params).slug);
  if (!project) return {};

  // British English lists leave out the last comma, like the rest of the site
  const tools = new Intl.ListFormat("en-GB").format(project.technologies);
  return {
    title: project.title,
    description: `${project.description} Work by Rob Williams, a Seattle frontend developer and designer, using ${tools}.`,
    // Search should send people to the main pages, so project pages stay out of results
    robots: { index: false, follow: true },
  };
}

// The layout draws the desktop and its windows
export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const trail = [
    { name: "Home", path: "/" },
    { name: "Work", path: "/work" },
    { name: getPortfolioProject(slug)?.title, path: `/work/${slug}` },
  ];

  return (
    <JsonLd
      data={{
        "@type": "BreadcrumbList",
        itemListElement: trail.map(({ name, path }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item: `${SITE_URL}${path}`,
        })),
      }}
    />
  );
}
