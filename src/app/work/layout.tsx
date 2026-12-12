import type { Metadata } from "next";

// The page itself is a client component, so its title is set here
export const metadata: Metadata = {
  title: { default: "Work", template: "%s | Robot Williams" },
  description: "Things Rob Williams has worked on.",
};

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return children;
}
