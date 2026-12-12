"use client";

import { GoogleTagManager } from "@next/third-parties/google";
import { usePathname } from "next/navigation";
import { GOOGLE_TAG_MANAGER_ID } from "@/lib/site";
import type { DesktopContent } from "@/types";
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
      {process.env.NODE_ENV === "production" && (
        <GoogleTagManager gtmId={GOOGLE_TAG_MANAGER_ID} />
      )}
    </PageLoadWrapper>
  );
}
