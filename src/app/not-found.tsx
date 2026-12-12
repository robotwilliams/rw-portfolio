import type { Metadata } from "next";
import RetroDesktop from "@/components/RetroDesktop";

export const metadata: Metadata = {
  title: "Not Found | Robot Williams",
};

export default function NotFound() {
  return <RetroDesktop isNotFound />;
}
