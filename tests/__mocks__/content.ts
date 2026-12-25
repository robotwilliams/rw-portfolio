import type { DesktopContent, ProjectView, VideoView } from "@/types";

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

export const mockVideo = (video: Partial<VideoView> = {}): VideoView => ({
  slug: "test-video",
  title: "Test Video",
  date: "2026-01-01",
  src: "https://files.test/test-video.mp4",
  poster: "https://files.test/test-video.jpg",
  width: 960,
  height: 720,
  duration: 65,
  html: "<p>Video words</p>",
  ...video,
});

export const mockContent = (content: Partial<DesktopContent> = {}): DesktopContent => ({
  about: { title: "About", description: "", html: "<p>About words</p>" },
  services: { title: "Services", description: "", html: "<p>Services words</p>" },
  contact: { title: "Contact", description: "", html: "<p>Contact words</p>" },
  privacy: { title: "Privacy", description: "", html: "<p>Privacy words</p>" },
  projects: [],
  videos: { title: "Videos", description: "", html: "", items: [] },
  ...content,
});
