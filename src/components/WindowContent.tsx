"use client";

import { usePathname } from "next/navigation";
import { useContext, useEffect } from "react";
import { useContent } from "@/lib/useContent";
import type { PortfolioProject } from "@/types";
import ContactPage from "./ContactPage";
import { DesktopContext, type DesktopApp } from "./DesktopContext";
import PageLayout, {
  ContentSection,
  ErrorMessage,
  InfoCard,
  LoadingMessage,
} from "./PageLayout";
import PixelIcon from "./PixelIcon";
import ProjectWindow from "./ProjectWindow";

const markdownPages = {
  about: {
    title: "About",
    description: "Learn more about Rob Williams, Frontend Maker and creative developer.",
  },
  contact: {
    title: "Say Hello",
    description: "Get in touch with Rob Williams for your next project.",
  },
};

function MarkdownPage({ page }: { page: "about" | "contact" }) {
  const { data, failed, retry } = useContent<{ html: string }>(page);

  let body = <LoadingMessage />;
  if (failed) {
    body = <ErrorMessage title="Failed to load content" onRetry={retry} />;
  } else if (data && page === "contact") {
    body = <ContactPage html={data.html} />;
  } else if (data) {
    body = <div className="prose" dangerouslySetInnerHTML={{ __html: data.html }} />;
  }

  return (
    <PageLayout {...markdownPages[page]} icon={page}>
      {body}
    </PageLayout>
  );
}

function projectApp(project: PortfolioProject): DesktopApp {
  return {
    id: `/work/${project.slug}`,
    title: project.title,
    icon: "folder",
    content: <ProjectWindow project={project} />,
  };
}

function ProjectList({ projects }: { projects: PortfolioProject[] }) {
  const { openWindow } = useContext(DesktopContext);
  const pathname = usePathname();

  // A project's own address opens its window
  useEffect(() => {
    const project = projects.find(({ slug }) => pathname === `/work/${slug}`);
    if (project) openWindow(projectApp(project));
  }, [projects, pathname, openWindow]);

  const categories = [...new Set(projects.map((project) => project.category))];

  return (
    <>
      <ContentSection title="Projects">
        <div className="project-tiles">
          {projects.map((project) => (
            <button
              key={project.slug}
              type="button"
              className="project-tile group"
              onClick={() => openWindow(projectApp(project))}
            >
              <PixelIcon name="folder" size={64} className="group-hover:hidden" />
              <PixelIcon name="folder-open" size={64} className="hidden group-hover:block" />
              <span className="project-tile-title">{project.title}</span>
              <span className="project-tile-meta">
                {project.category}
                <br />
                {new Date(project.date).getUTCFullYear()}
              </span>
              {project.featured && <span className="project-tile-featured">Featured</span>}
            </button>
          ))}
        </div>
      </ContentSection>

      <ContentSection title="Project Categories">
        <div className="info-cards">
          {categories.map((category) => {
            const count = projects.filter((project) => project.category === category).length;
            return (
              <InfoCard key={category} title={category}>
                {count} {count === 1 ? "project" : "projects"}
              </InfoCard>
            );
          })}
        </div>
      </ContentSection>
    </>
  );
}

function WorkPage() {
  const { data, failed, retry } = useContent<{ data: PortfolioProject[] }>("projects");

  let body = <LoadingMessage />;
  if (failed) {
    body = <ErrorMessage title="Failed to load projects" onRetry={retry} />;
  } else if (data) {
    body = <ProjectList projects={data.data} />;
  }

  return (
    <PageLayout
      title="Work"
      description="Things I've worked on. Click a folder to peek inside."
      icon="work"
    >
      {body}
    </PageLayout>
  );
}

// What the About, Work and Contact windows show
export default function WindowContent({ page }: { page: "about" | "work" | "contact" }) {
  return page === "work" ? <WorkPage /> : <MarkdownPage page={page} />;
}
