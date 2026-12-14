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
  about: { title: "About", description: "", html: "<p>About words</p>" },
  services: { title: "Services", description: "", html: "<p>Services words</p>" },
  contact: { title: "Contact", description: "", html: "<p>Contact words</p>" },
  privacy: { title: "Privacy", description: "", html: "<p>Privacy words</p>" },
  projects: [],
  ...content,
});
