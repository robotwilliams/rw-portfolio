"use client";

import Image from "next/image";
import { useContext } from "react";
import type { ProjectImage } from "@/types";
import { OpenWindowContext } from "./OpenWindowContext";

// What an image window shows
function ImageWindow({ image }: { image: ProjectImage }) {
  return (
    <div className="flex h-full items-center justify-center p-4">
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes="100vw"
        className="max-h-full max-w-full object-contain"
      />
    </div>
  );
}

export default function ProjectImageGallery({ images }: { images: ProjectImage[] }) {
  const openWindow = useContext(OpenWindowContext);

  return (
    <div className="gallery-grid">
      {images.map((image) => (
        <button
          key={image.src}
          type="button"
          className="gallery-item"
          onClick={() =>
            openWindow({
              id: image.src,
              title: image.alt,
              icon: "folder",
              content: <ImageWindow image={image} />,
            })
          }
        >
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            sizes="(max-width: 768px) 100vw, 480px"
          />
        </button>
      ))}
    </div>
  );
}
