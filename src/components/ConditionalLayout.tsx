"use client";

import { usePathname } from "next/navigation";
import type { ProjectLink } from "@/types";
import PageLoadWrapper from "./PageLoadWrapper";
import RetroDesktop from "./RetroDesktop";

/**
 * Conditional Layout Wrapper
 *
 * Shows the desktop for the portfolio routes. Everything
 * else, such as admin and the 404 page, renders its own page.
 */
export default function ConditionalLayout({
  children,
  projects,
}: {
  children: React.ReactNode;
  projects: ProjectLink[];
}) {
  const pathname = usePathname();

  const isDesktopRoute = [
    "/",
    "/about",
    "/work",
    "/contact",
    ...projects.map(({ slug }) => `/work/${slug}`),
  ].includes(pathname);

  if (!isDesktopRoute) {
    return <>{children}</>;
  }

  return (
    <PageLoadWrapper>
      <RetroDesktop projects={projects} />
    </PageLoadWrapper>
  );
}
