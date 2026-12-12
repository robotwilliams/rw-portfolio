import type { DesktopContent, ProjectView } from "@/types";

export const mockProject = (project: Partial<ProjectView> = {}): ProjectView => ({
  slug: "test-project",
  title: "Test Project",
  description: "A test project",
  category: "Design",
  client: "Test Client",
  date: "2024-01-01",
  duration: "2 months",
  technologies: ["React"],
  image: "",
  featured: false,
  html: "<p>Project words</p>",
  ...project,
});

export const mockContent = (content: Partial<DesktopContent> = {}): DesktopContent => ({
  about: "<p>About words</p>",
  contact: "<p>Contact words</p>",
  privacy: "<p>Privacy words</p>",
  projects: [],
  ...content,
});
