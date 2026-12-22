import { splitCategories } from "@/lib/utils";
import type { ProjectView } from "@/types";
import PageLayout, { ContentSection, LinkButton } from "./PageLayout";
import ProjectImageGallery from "./ProjectImageGallery";
import VintageButton from "./VintageButton";

// What a project window shows
export default function ProjectWindow({ project }: { project: ProjectView }) {
  const { gallery = [], html, live_url, github_url, category } = project;

  return (
    <PageLayout title={project.title} description={project.description} icon="folder-open">
      <div className="project-layout">
        <aside className="project-facts" aria-label="Project Overview">
          <dl>
            {project.client && (
              <>
                <dt>Client</dt>
                <dd>{project.client}</dd>
              </>
            )}
            {project.duration && (
              <>
                <dt>Duration</dt>
                <dd>{project.duration}</dd>
              </>
            )}
            <dt>Date</dt>
            <dd>{new Date(project.date).toLocaleDateString(undefined, { timeZone: "UTC" })}</dd>
            <dt>Technologies Used</dt>
            <dd className="tags">
              {project.technologies.map((tech) => (
                <span key={tech} className="tag" data-looks-pressable={`Tag: ${tech}`}>
                  {tech}
                </span>
              ))}
            </dd>
          </dl>
          {/* A website with no link, such as an older one that is gone, gets a grayed out button */}
          {live_url ? (
            <LinkButton href={live_url}>View Live Site</LinkButton>
          ) : (
            splitCategories(category).includes("Web Development") && (
              <VintageButton disabled>No Live Link</VintageButton>
            )
          )}
          {github_url && <LinkButton href={github_url}>View Code</LinkButton>}
        </aside>

        <div className="project-main">
          {gallery.length > 0 && (
            <ContentSection title="Project Gallery">
              <ProjectImageGallery project={project.title} images={gallery} />
            </ContentSection>
          )}
          <ContentSection title="Project Details">
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          </ContentSection>
          <ContentSection title="Need Something Similar?">
            <p className="prose">
              <a href="/contact">Tell me about your project</a>. A rough idea is plenty to get started.
            </p>
          </ContentSection>
        </div>
      </div>
    </PageLayout>
  );
}
