import type { Metadata } from "next";
import RetroDesktop from "@/components/RetroDesktop";
import TagManager from "@/components/TagManager";
import { getDesktopContent } from "@/lib/markdown";

export const metadata: Metadata = {
  title: "Not Found",
};

export default async function NotFound() {
  return (
    <>
      <RetroDesktop content={await getDesktopContent()} isNotFound />
      <TagManager />
    </>
  );
}
