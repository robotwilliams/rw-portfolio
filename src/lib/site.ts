// Facts about the site that more than one component needs

export const SITE_URL = "https://robotwilliams.com";

// The name search engines and shared links show for the site
export const SITE_NAME = "robotwilliams";

// Public id of the Tag Manager container that loads Google Analytics
export const GOOGLE_TAG_MANAGER_ID = "GTM-N3CMX9GD";

export const CONTACT_EMAIL = "robwilliamsdeveloper@gmail.com";

export const SOCIAL_LINKS = [
  {
    name: "GitHub",
    handle: "robotwilliams",
    url: "https://github.com/robotwilliams",
    icon: "code",
  },
  {
    name: "LinkedIn",
    handle: "Robert Williams",
    url: "https://www.linkedin.com/pub/robert-williams/30/80b/5b0",
    icon: "case",
  },
  {
    name: "CodePen",
    handle: "robotwilliams",
    url: "https://codepen.io/robotwilliams",
    icon: "pen",
  },
] as const;

// Put resume.pdf in /public and set this to "/resume.pdf" to show the button
export const RESUME_URL: string | null = null;

// The sticky note on the desktop. Keep each line under 26 characters.
export const NOTE = {
  title: "NOW.txt",
  lines: ["Seattle, WA.", "Up for new projects."],
};
