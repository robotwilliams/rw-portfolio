import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Joins class names and lets later Tailwind classes win
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
} 

// A project can list more than one category, separated by commas
export function splitCategories(category: string): string[] {
  return category
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
}

// Slugs become file paths, so only lowercase words joined by hyphens are allowed
export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);
}

// Seconds as minutes and seconds, like 1:05
export function formatTime(seconds: number): string {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

// A title as a file name, like "My Video!" to "my-video"
export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f']/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
