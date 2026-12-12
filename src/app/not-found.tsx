import type { Metadata } from "next";
import RetroDesktop from "@/components/RetroDesktop";
import { getProjectLinks } from "@/lib/markdown";

export const metadata: Metadata = {
  title: "Not Found | Robot Williams",
};

export default function NotFound() {
  return <RetroDesktop projects={getProjectLinks()} isNotFound />;
}
