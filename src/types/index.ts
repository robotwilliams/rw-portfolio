/**
 * Centralized Type Definitions
 *
 * This file contains all shared TypeScript interfaces and types
 * used throughout the application to ensure consistency and
 * eliminate duplication.
 */

/**
 * Project Image Interface
 *
 * Defines the structure for project gallery images.
 */
export interface ProjectImage {
  src: string; // Image source path
  alt: string; // Alt text for accessibility
  width: number; // Image width
  height: number; // Image height
}

/**
 * Portfolio Project Interface
 *
 * Defines the complete structure for portfolio project data.
 * This includes both metadata (from frontmatter) and content (from markdown body).
 * All fields are used throughout the portfolio pages for display and filtering.
 */
export interface PortfolioProject {
  // Basic project information
  title: string; // Project title
  description: string; // Short project description
  slug: string; // URL-friendly identifier
  category: string; // Project category (e.g., "Web Development")
  client: string; // Client name
  date: string; // Project completion date
  duration: string; // Project duration (e.g., "3 months")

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

/** What a link to a project needs */
export type ProjectLink = Pick<PortfolioProject, "slug" | "title">;

/**
 * Page Data Interface
 *
 * Defines the structure for page metadata extracted from markdown frontmatter.
 * This interface is flexible to accommodate various frontmatter fields
 * that different pages might have.
 */
export interface PageData {
  title: string; // Page title for SEO and display
  description: string; // Page description for SEO
  [key: string]: string | number | boolean | string[]; // Additional frontmatter fields
}
