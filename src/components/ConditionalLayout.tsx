"use client";

import { usePathname } from "next/navigation";
import type { DesktopContent } from "@/types";
import PageLoadWrapper from "./PageLoadWrapper";
import RetroDesktop from "./RetroDesktop";
import TagManager from "./TagManager";

/**
 * Conditional Layout Wrapper
 *
 * Shows the desktop for the portfolio routes. Everything
 * else, such as admin and the 404 page, renders its own page.
 */
export default function ConditionalLayout({
  children,
  content,
}: {
  children: React.ReactNode;
  content: DesktopContent;
}) {
  const pathname = usePathname();

  const isDesktopRoute = [
    "/",
    "/about",
    "/work",
    "/services",
    "/videos",
    "/contact",
    "/privacy",
    ...content.projects.map(({ slug }) => `/work/${slug}`),
  ].includes(pathname);

  if (!isDesktopRoute) {
    return <>{children}</>;
  }

  return (
    <PageLoadWrapper>
      {children}
      <RetroDesktop content={content} />
      <TagManager />
    </PageLoadWrapper>
  );
}
