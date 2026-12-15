"use client";

import { sendGTMEvent } from "@next/third-parties/google";
import Image from "next/image";
import { useContext } from "react";
import type { ProjectImage } from "@/types";
import { DesktopContext } from "./DesktopContext";
import ImageViewer, { imageFileName } from "./ImageViewer";

interface ProjectImageGalleryProps {
  project: string;
  images: ProjectImage[];
}

export default function ProjectImageGallery({ project, images }: ProjectImageGalleryProps) {
  const { openWindow, closeWindow } = useContext(DesktopContext);

  // One window per gallery. Moving to another image opens the same window again.
  const showImage = (index: number, thumbnail: HTMLElement) => {
    sendGTMEvent({ event: "image_view", project, image_number: index + 1 });
    const app = {
      id: `${images[0].src} viewer`,
      onClose: () => thumbnail.focus(),
    };

    openWindow({
      ...app,
      title: imageFileName(index),
      icon: "image",
      content: (
        <ImageViewer
          images={images}
          index={index}
          onShow={(next) => showImage(next, thumbnail)}
          onClose={() => closeWindow(app)}
        />
      ),
    });
  };

  return (
    <div className="gallery-grid">
      {images.map((image, index) => (
        <button
          key={image.src}
          type="button"
          className="gallery-item"
          onClick={(e) => showImage(index, e.currentTarget)}
        >
          <Image
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            sizes="(max-width: 768px) 100vw, 480px"
          />
          <span>{image.alt}</span>
        </button>
      ))}
    </div>
  );
}
