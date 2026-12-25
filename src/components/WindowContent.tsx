import { splitCategories } from "@/lib/utils";
import type { DesktopContent, PageView, ProjectView } from "@/types";
import ContactPage from "./ContactPage";
import type { DesktopApp } from "./DesktopContext";
import PageLayout, { ContentSection, InfoCard } from "./PageLayout";
import PixelIcon, { type IconName } from "./PixelIcon";
import ProjectWindow from "./ProjectWindow";
import VideoPlayer from "./VideoPlayer";

function WorkPage({ projects }: { projects: ProjectView[] }) {
  // Every category in use, the busiest first
  const counts = new Map<string, number>();
  for (const name of projects.flatMap((project) => splitCategories(project.category))) {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const categories = [...counts].sort((a, b) => b[1] - a[1]);

  return (
    <PageLayout
      title="Work"
      description="Things I've worked on. Open a folder to look inside."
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
          {categories.map(([category, count]) => (
            <InfoCard key={category} title={category}>
              {count} {count === 1 ? "project" : "projects"}
            </InfoCard>
          ))}
        </div>
      </ContentSection>
    </PageLayout>
  );
}

export const WORK_PATH = "/work";

// A window that shows one markdown page
const getPageApp = (id: string, title: string, icon: IconName, page: PageView): DesktopApp => ({
  id,
  title,
  icon,
  content: (
    <PageLayout title={page.title} description={page.description} icon={icon}>
      <div className="prose" dangerouslySetInnerHTML={{ __html: page.html }} />
    </PageLayout>
  ),
});

// The apps with an icon on the desktop
export const getApps = ({
  about,
  services,
  contact,
  projects,
  videos,
}: DesktopContent): DesktopApp[] => [
  getPageApp("/about", "About", "about", about),
  { id: WORK_PATH, title: "Work", icon: "work", content: <WorkPage projects={projects} /> },
  getPageApp("/services", "Services", "services", services),
  {
    id: "/videos",
    title: "Videos",
    icon: "videos",
    size: { width: 1000, height: 860 },
    content: (
      <PageLayout title={videos.title} description={videos.description} icon="videos">
        {videos.items.length > 0 ? (
          <VideoPlayer videos={videos.items} />
        ) : (
          <p>Nothing on right now. Check back later.</p>
        )}
      </PageLayout>
    ),
  },
  {
    id: "/contact",
    title: "Contact",
    icon: "contact",
    content: (
      <PageLayout
        title={contact.title}
        description={contact.description}
        icon="contact"
      >
        <ContactPage html={contact.html} />
      </PageLayout>
    ),
  },
];

// Opens from the Start menu only
export const getPrivacyApp = ({ privacy }: DesktopContent) =>
  getPageApp("/privacy", "Privacy", "start", privacy);

export const getProjectApps = ({ projects }: DesktopContent): DesktopApp[] =>
  projects.map((project) => ({
    id: `/work/${project.slug}`,
    title: project.title,
    icon: "folder",
    content: <ProjectWindow project={project} />,
  }));
