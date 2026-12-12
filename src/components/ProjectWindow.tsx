"use client";

import { useEffect, useState } from "react";
import type { PortfolioProject } from "@/types";
import { useContent } from "@/lib/useContent";
import PageLayout, {
  ContentSection,
  ErrorMessage,
  LinkButton,
  LoadingMessage,
} from "./PageLayout";
import ProjectImageGallery from "./ProjectImageGallery";

// What a project window shows
export default function ProjectWindow({ project }: { project: PortfolioProject }) {
  const [html, setHtml] = useState<string | null>(null);
  const { gallery = [], live_url, github_url } = project;

  useEffect(() => {
    fetch("/api/content/markdown", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markdown: project.content }),
    })
      .then((response) => response.json())
      .then((result) => {
        if (!result.success) throw new Error(result.error);
        setHtml(result.data);
      })
      .catch(() => setHtml("<p>Failed to load content</p>"));
  }, [project.content]);

  return (
    <PageLayout title={project.title} description={project.description} icon="folder-open">
      <div className="project-layout">
        <aside className="project-facts" aria-label="Project Overview">
          <dl>
            <dt>Client</dt>
            <dd>{project.client}</dd>
            <dt>Duration</dt>
            <dd>{project.duration}</dd>
            <dt>Date</dt>
            <dd>{new Date(project.date).toLocaleDateString(undefined, { timeZone: "UTC" })}</dd>
            <dt>Technologies Used</dt>
            <dd className="tags">
              {project.technologies.map((tech) => (
                <span key={tech} className="tag">
                  {tech}
                </span>
              ))}
            </dd>
          </dl>
          {live_url && <LinkButton href={live_url}>View Live Site</LinkButton>}
          {github_url && <LinkButton href={github_url}>View Code</LinkButton>}
        </aside>

        <div className="project-main">
          {gallery.length > 0 && (
            <ContentSection title="Project Gallery">
              <ProjectImageGallery images={gallery} />
            </ContentSection>
          )}
          <ContentSection title="Project Details">
            {html === null ? (
              <LoadingMessage />
            ) : (
              <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
            )}
          </ContentSection>
        </div>
      </div>
    </PageLayout>
  );
}

// For links to a project from outside the Work window
export function ProjectWindowBySlug({ slug }: { slug: string }) {
  const { data, failed, retry } = useContent<{ data: PortfolioProject[] }>("projects");
  const project = data?.data.find((item) => item.slug === slug);

  if (project) return <ProjectWindow project={project} />;
  if (data || failed) return <ErrorMessage title="Failed to load project" onRetry={retry} />;
  return <LoadingMessage />;
}
