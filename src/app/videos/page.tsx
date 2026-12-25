import JsonLd from "@/components/JsonLd";
import { getAllVideos } from "@/lib/markdown";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Videos",
  description:
    "The videos window on robotOS, a portfolio that pretends to be a computer. It has a chunky retro player with real buttons. Press play and see what's on.",
};

// The layout draws the desktop and its windows. This tells search engines about each video.
export default function VideosPage() {
  return getAllVideos().map(({ slug, title, content, date, src, poster, duration }) => (
    <JsonLd
      key={slug}
      data={{
        "@type": "VideoObject",
        name: title,
        description: content.trim() || title,
        uploadDate: date,
        contentUrl: src,
        thumbnailUrl: poster,
        duration: `PT${Math.round(duration)}S`,
      }}
    />
  ));
}
