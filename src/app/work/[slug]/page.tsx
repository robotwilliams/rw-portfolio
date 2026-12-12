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

  const tools = new Intl.ListFormat("en").format(project.technologies);
  const timeTaken = project.duration ? `It took ${project.duration}, and I` : "I";
  return {
    title: project.title,
    description: `My work for ${project.client}. ${timeTaken} used ${tools}. Open the folder for the details.`,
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
