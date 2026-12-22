"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { ProjectImage } from "@/types";
import PixelGlyph from "./PixelGlyph";
import VintageButton, { vintageButtonClass } from "./VintageButton";

export const imageFileName = (index: number) =>
  `IMG_${String(index + 1).padStart(2, "0")}.PNG`;

interface ImageViewerProps {
  images: ProjectImage[];
  index: number;
  onShow: (index: number) => void;
  onClose: () => void;
}

// What an image window shows
export default function ImageViewer({ images, index, onShow, onClose }: ImageViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const image = images[index];
  const showNext = () => onShow((index + 1) % images.length);
  const showPrevious = () => onShow((index + images.length - 1) % images.length);

  // The keys work wherever the focus is inside this window
  useEffect(() => {
    const frame = viewerRef.current?.closest<HTMLElement>(".desktop-window");
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") showNext();
      if (e.key === "ArrowLeft") showPrevious();
      if (e.key === "Escape") onClose();
    };

    frame?.addEventListener("keydown", handleKeyDown);
    return () => frame?.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <div className="image-viewer" ref={viewerRef}>
      <div className="image-viewer-stage">
        <Image
          key={image.src}
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="100vw"
        />
      </div>

      <div className="image-viewer-bar">
        {images.length > 1 && (
          <>
            <div className="image-viewer-steps">
              <VintageButton variant="face" aria-label="Previous image" onClick={showPrevious}>
                <PixelGlyph name="prev" />
              </VintageButton>
              <p className="lcd">
                {index + 1} / {images.length}
              </p>
              <VintageButton variant="face" aria-label="Next image" onClick={showNext}>
                <PixelGlyph name="next" />
              </VintageButton>
            </div>

            <div className="image-viewer-thumbs">
              {images.map(({ src, alt, width, height }, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={alt}
                  aria-current={i === index}
                  onClick={() => onShow(i)}
                >
                  <Image src={src} alt="" width={width} height={height} sizes="56px" />
                </button>
              ))}
            </div>
          </>
        )}

        <p className="image-viewer-caption" aria-live="polite">{image.alt}</p>

        <a
          href={image.src}
          target="_blank"
          rel="noopener noreferrer"
          className={vintageButtonClass({ variant: "face" })}
          data-track="Full size photo"
        >
          Full size
          <PixelGlyph name="arrow-out" />
        </a>
      </div>
    </div>
  );
}
