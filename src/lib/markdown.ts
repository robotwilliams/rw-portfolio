import fs from "fs";
import matter from "gray-matter";
import path from "path";
import { remark } from "remark";
import html from "remark-html";
import { visit } from "unist-util-visit";
import type { Root, Heading } from "mdast";

const contentDirectory = path.join(process.cwd(), "content");

import { PageData, PortfolioProject, ProjectImage, ProjectLink } from "@/types";

// Older projects list gallery images as plain paths
function transformGalleryData(gallery: unknown): ProjectImage[] {
  if (!gallery || !Array.isArray(gallery)) {
    return [];
  }

  // If it's already in the correct format, return as-is
  if (gallery.length > 0 && typeof gallery[0] === 'object' && gallery[0].src) {
    return gallery as ProjectImage[];
  }

  // Convert from string[] format to ProjectImage[] format
  return gallery.map((imagePath: string, index: number) => ({
    src: imagePath,
    alt: `Project Image ${index + 1}`,
    width: 1200,
    height: 900,
  }));
}

export function getPageData(pageName: string): PageData {
  const fullPath = path.join(contentDirectory, "pages", `${pageName}.md`);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data } = matter(fileContents);

  return data as PageData;
}

export function getPageContent(pageName: string): string {
  const fullPath = path.join(contentDirectory, "pages", `${pageName}.md`);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { content } = matter(fileContents);

  return content;
}

// Newest first
export function getAllPortfolioProjects(): PortfolioProject[] {
  const portfolioDirectory = path.join(contentDirectory, "portfolio");
  const fileNames = fs.readdirSync(portfolioDirectory);

  const allProjectsData = fileNames
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => {
      const fullPath = path.join(portfolioDirectory, fileName);
      const fileContents = fs.readFileSync(fullPath, "utf8");
      const { data, content } = matter(fileContents);

      return {
        slug: data.slug || fileName.replace(/\.md$/, ""), // Use frontmatter slug or fallback to filename
        content,
        ...data,
        gallery: transformGalleryData(data.gallery),
      } as PortfolioProject;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return allProjectsData;
}

/** Just the address and name of each project, for the desktop. */
export function getProjectLinks(): ProjectLink[] {
  return getAllPortfolioProjects().map(({ slug, title }) => ({ slug, title }));
}

export function getPortfolioProject(slug: string): PortfolioProject | null {
  try {
    const fullPath = path.join(contentDirectory, "portfolio", `${slug}.md`);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data, content } = matter(fileContents);

    return {
      slug,
      content,
      ...data,
      gallery: transformGalleryData(data.gallery),
    } as PortfolioProject;
  } catch {
    return null;
  }
}

export function getFeaturedProjects(): PortfolioProject[] {
  const allProjects = getAllPortfolioProjects();
  return allProjects.filter((project) => project.featured);
}

// Project headings sit under window headings, so drop them two levels
function shiftHeadingLevels() {
  return function (tree: Root) {
    visit(tree, "heading", (node: Heading) => {
      // Shift heading level down by 2, but don't go below h6
      const newLevel = Math.min(6, node.depth + 2) as 1 | 2 | 3 | 4 | 5 | 6;
      node.depth = newLevel;
    });
  };
}

export async function markdownToHtml(markdown: string): Promise<string> {
  const result = await remark()
    .use(shiftHeadingLevels)
    .use(html)
    .process(markdown);
  return result.toString();
}
