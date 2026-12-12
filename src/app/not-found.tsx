import type { Metadata } from "next";
import RetroDesktop from "@/components/RetroDesktop";
import { getProjectLinks } from "@/lib/markdown";

export const metadata: Metadata = {
  title: "Not Found",
};

export default function NotFound() {
  return <RetroDesktop projects={getProjectLinks()} isNotFound />;
}
