export interface ProjectImage {
  src: string; // Image source path
  alt: string; // Alt text for accessibility
  width: number; // Image width
  height: number; // Image height
}

export interface PortfolioProject {
  // Basic project information
  title: string; // Project title
  description: string; // Short project description
  slug: string; // URL-friendly identifier
  category: string; // Project category, or several separated by commas (e.g., "Print, Design")
  client?: string; // Client name
  date: string; // Project completion date
  duration?: string; // Project duration (e.g., "3 months")

  // Technical information
  technologies: string[]; // Array of technologies used
  image: string; // Main project image path
  gallery?: ProjectImage[]; // Optional gallery of additional images

  // Links
  live_url?: string; // Link to live project
  github_url?: string; // Link to GitHub repository

  // Display options
  featured: boolean; // Whether to show in featured section

  // Content
  content: string; // Full markdown content
}

/** A project with its markdown turned into HTML */
export type ProjectView = Omit<PortfolioProject, "content"> & { html: string };

/** A page with its markdown turned into HTML */
export interface PageView {
  title: string;
  description: string;
  html: string;
}

/** A video. The file sits in Vercel Blob and the words are markdown. */
export interface Video {
  slug: string;
  title: string;
  date: string;
  src: string; // Address of the MP4
  poster: string; // Address of the cover picture
  width: number;
  height: number;
  duration: number; // Seconds
  content: string;
}

/** A video with its markdown turned into HTML */
export type VideoView = Omit<Video, "content"> & { html: string };

/** Everything the windows show */
export interface DesktopContent {
  about: PageView;
  services: PageView;
  contact: PageView;
  privacy: PageView;
  projects: ProjectView[];
  videos: PageView & { items: VideoView[] };
}
