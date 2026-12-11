"use client";

import { usePathname } from "next/navigation";
import { useCallback, useContext, useEffect, useState } from "react";
import type { PortfolioProject } from "@/types";
import { ContactPageBody } from "./ContactForm";
import { OpenWindowContext, type DesktopApp } from "./OpenWindowContext";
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
    title: "About Robot Williams",
    description: "Learn more about Rob Williams, Frontend Maker and creative developer.",
  },
  contact: {
    title: "Contact",
    description: "Get in touch with Rob Williams for your next project.",
  },
};

const MAP_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2687.5!2d-122.3493!3d47.6205!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x5490154f4f66dd1d%3A0x385b22aac5770c0!2sSpace%20Needle!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus&q=Space+Needle+Seattle+WA";

// Loads JSON from the content API
function useContent<T>(name: string) {
  const [data, setData] = useState<T | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(
    () =>
      fetch(`/api/content/${name}`, { cache: "no-store" })
        .then((response) => {
          if (!response.ok) throw new Error(response.statusText);
          return response.json();
        })
        .then(setData)
        .catch(() => setFailed(true)),
    [name]
  );

  useEffect(() => {
    void load();
  }, [load]);

  const retry = () => {
    setFailed(false);
    void load();
  };

  return { data, failed, retry };
}

function MarkdownPage({ page }: { page: "about" | "contact" }) {
  const { data, failed, retry } = useContent<{ html: string }>(page);

  let body = <LoadingMessage />;
  if (failed) {
    body = <ErrorMessage title="Failed to load content" onRetry={retry} />;
  } else if (data && page === "contact") {
    body = <ContactPageBody html={data.html} />;
  } else if (data) {
    body = <div className="prose" dangerouslySetInnerHTML={{ __html: data.html }} />;
  }

  return (
    <PageLayout {...markdownPages[page]} icon={page}>
      {body}

      {page === "contact" && (
        <ContentSection title="Location">
          <div className="map-frame">
            <iframe
              src={MAP_URL}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Seattle Space Needle Location"
            />
          </div>
          <p>Seattle, Washington, near the Space Needle</p>
        </ContentSection>
      )}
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
  const openWindow = useContext(OpenWindowContext);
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
                {project.category} · {new Date(project.date).getUTCFullYear()}
              </span>
              {project.featured && <span className="tag tag-featured">Featured</span>}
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
      title="My Work"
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
