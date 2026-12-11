"use client";

import { usePathname } from "next/navigation";
import PageLoadWrapper from "./PageLoadWrapper";
import RetroDesktop from "./RetroDesktop";

/**
 * Conditional Layout Wrapper
 *
 * Shows the desktop for the portfolio routes. Everything
 * else, such as admin and the 404 page, renders its own content.
 */
export default function ConditionalLayout({
  children,
  projectSlugs,
}: {
  children: React.ReactNode;
  projectSlugs: string[];
}) {
  const pathname = usePathname();

  const isDesktopRoute = [
    "/",
    "/about",
    "/work",
    "/contact",
    ...projectSlugs.map((slug) => `/work/${slug}`),
  ].includes(pathname);

  if (!isDesktopRoute) {
    return <>{children}</>;
  }

  return (
    <PageLoadWrapper>
      <RetroDesktop />
    </PageLoadWrapper>
  );
}
