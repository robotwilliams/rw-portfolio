import fs from "fs";
import matter from "gray-matter";
import path from "path";
import { remark } from "remark";
import html from "remark-html";
import { visit } from "unist-util-visit";
import type { Root, Heading } from "mdast";

const contentDirectory = path.join(process.cwd(), "content");

import type { DesktopContent, PageView, PortfolioProject, ProjectImage, Video } from "@/types";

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

async function getPage(pageName: string): Promise<PageView> {
  const fullPath = path.join(contentDirectory, "pages", `${pageName}.md`);
  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  return {
    title: data.title,
    description: data.description,
    html: await markdownToHtml(content),
  };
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

// Newest first. The folder is gone when there are no videos, because git drops empty folders.
export function getAllVideos(): Video[] {
  const folder = path.join(contentDirectory, "videos");
  if (!fs.existsSync(folder)) return [];

  return fs
    .readdirSync(folder)
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => {
      const { data, content } = matter(fs.readFileSync(path.join(folder, fileName), "utf8"));
      return { ...data, slug: fileName.replace(/\.md$/, ""), content } as Video;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function shiftHeadings(levels: number) {
  return (tree: Root) =>
    visit(tree, "heading", (node: Heading) => {
      node.depth = Math.min(6, node.depth + levels) as Heading["depth"];
    });
}

export async function markdownToHtml(markdown: string, headingShift = 0): Promise<string> {
  const result = await remark().use(shiftHeadings, headingShift).use(html).process(markdown);
  return result.toString();
}

/** The words for every window, so they arrive with the page. */
export async function getDesktopContent(): Promise<DesktopContent> {
  return {
    about: await getPage("about"),
    services: await getPage("services"),
    contact: await getPage("contact"),
    privacy: await getPage("privacy"),
    projects: await Promise.all(
      getAllPortfolioProjects().map(async ({ content, ...project }) => ({
        ...project,
        // Project headings sit under window headings, so drop them two levels
        html: await markdownToHtml(content, 2),
      })),
    ),
    videos: {
      ...(await getPage("videos")),
      items: await Promise.all(
        getAllVideos().map(async ({ content, ...video }) => ({
          ...video,
          html: await markdownToHtml(content, 2),
        })),
      ),
    },
  };
}
