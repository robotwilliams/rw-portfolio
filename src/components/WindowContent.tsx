import type { DesktopContent, ProjectView } from "@/types";
import ContactPage from "./ContactPage";
import type { DesktopApp } from "./DesktopContext";
import PageLayout, { ContentSection, InfoCard } from "./PageLayout";
import PixelIcon from "./PixelIcon";
import ProjectWindow from "./ProjectWindow";

function WorkPage({ projects }: { projects: ProjectView[] }) {
  const categories = [...new Set(projects.map((project) => project.category))];

  return (
    <PageLayout
      title="Work"
      description="Things I've worked on. Click a folder to peek inside."
      icon="work"
    >
      <ContentSection title="Projects">
        <div className="project-tiles">
          {projects.map((project) => (
            <a key={project.slug} href={`/work/${project.slug}`} className="project-tile group">
              <PixelIcon name="folder" size={64} className="group-hover:hidden" />
              <PixelIcon name="folder-open" size={64} className="hidden group-hover:block" />
              <span className="project-tile-title">{project.title}</span>
              <span className="project-tile-meta">
                {project.category}
                <br />
                {new Date(project.date).getUTCFullYear()}
              </span>
              {project.featured && <span className="project-tile-featured">Featured</span>}
            </a>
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
    </PageLayout>
  );
}

export const WORK_PATH = "/work";

// The apps with an icon on the desktop
export const getApps = ({ about, contact, projects }: DesktopContent): DesktopApp[] => [
  {
    id: "/about",
    title: "About",
    icon: "about",
    content: (
      <PageLayout
        title="About"
        description="Learn more about Rob Williams, Frontend Maker and creative developer."
        icon="about"
      >
        <div className="prose" dangerouslySetInnerHTML={{ __html: about }} />
      </PageLayout>
    ),
  },
  { id: WORK_PATH, title: "Work", icon: "work", content: <WorkPage projects={projects} /> },
  {
    id: "/contact",
    title: "Contact",
    icon: "contact",
    content: (
      <PageLayout
        title="Say Hello"
        description="Get in touch with Rob Williams for your next project."
        icon="contact"
      >
        <ContactPage html={contact} />
      </PageLayout>
    ),
  },
];

// Opens from the Start menu only
export const getPrivacyApp = ({ privacy }: DesktopContent): DesktopApp => ({
  id: "/privacy",
  title: "Privacy",
  icon: "start",
  content: (
    <PageLayout
      title="Privacy"
      description="What this site collects and what it doesn't."
      icon="start"
    >
      <div className="prose" dangerouslySetInnerHTML={{ __html: privacy }} />
    </PageLayout>
  ),
});

export const getProjectApps = ({ projects }: DesktopContent): DesktopApp[] =>
  projects.map((project) => ({
    id: `/work/${project.slug}`,
    title: project.title,
    icon: "folder",
    content: <ProjectWindow project={project} />,
  }));
