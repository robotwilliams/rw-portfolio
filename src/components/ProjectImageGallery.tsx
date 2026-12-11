"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { clampWindowPosition, getResponsiveWindowSize, nextZIndex } from "@/lib/window-layout";

/**
 * Project Image Gallery Component
 *
 * A reusable masonry-style image gallery component that displays project images
 * in a responsive 2-column layout. Images can be clicked to open in cascading
 * windows with Windows 98-style controls.
 *
 * Features:
 * - Masonry layout with 2 columns
 * - Responsive design for mobile and desktop
 * - Click to open images in new windows
 * - Windows 98-style window controls
 * - Proper cascading positioning
 * - Portal rendering for proper z-indexing
 * - No pixel filter on images for crisp display
 */

interface ProjectImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

interface ProjectImageGalleryProps {
  images: ProjectImage[];
  className?: string;
}

interface ImageWindowProps {
  image: ProjectImage;
  onClose: () => void;
  onMinimize: () => void;
  onActivate: () => void;
  position: { x: number; y: number };
  zIndex: number;
}

function ImageWindow({ image, onClose, onMinimize, onActivate, position, zIndex }: ImageWindowProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [windowPosition, setWindowPosition] = useState(position);

  const windowSize = getResponsiveWindowSize();

  const startDrag = (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target;
    if (target instanceof Element && target.closest("button")) {
      return;
    }
    if (e.pointerType === "mouse" && e.button !== 0) {
      return;
    }

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic events have no active pointer. Document listeners still run.
    }
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - windowPosition.x,
      y: e.clientY - windowPosition.y,
    });
  };

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (isDragging) {
      setWindowPosition(clampWindowPosition(
        e.clientX - dragOffset.x,
        e.clientY - dragOffset.y,
        windowSize,
        window.innerWidth,
        window.innerHeight,
      ));
    }
  }, [isDragging, dragOffset, windowSize]);

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("pointermove", handlePointerMove);
      document.addEventListener("pointerup", handlePointerUp);
      document.addEventListener("pointercancel", handlePointerUp);
      return () => {
        document.removeEventListener("pointermove", handlePointerMove);
        document.removeEventListener("pointerup", handlePointerUp);
        document.removeEventListener("pointercancel", handlePointerUp);
      };
    }
  }, [isDragging, handlePointerMove, handlePointerUp]);

  // Keep window centered when screen resizes
  useEffect(() => {
    const handleWindowResize = () => {
      const newWindowSize = getResponsiveWindowSize();
      const centered = clampWindowPosition(
        (window.innerWidth - newWindowSize.width) / 2,
        (window.innerHeight - newWindowSize.height) / 2,
        newWindowSize,
        window.innerWidth,
        window.innerHeight,
      );

      setWindowPosition(centered);
    };

    window.addEventListener("resize", handleWindowResize);
    return () => window.removeEventListener("resize", handleWindowResize);
  }, []);

  const windowContent = (
    <div
      className="retro-window fixed"
      style={{
        left: windowPosition.x,
        top: windowPosition.y,
        width: windowSize.width,
        height: windowSize.height,
        zIndex: zIndex,
        maxWidth: "calc(100vw - 16px)",
        maxHeight: "calc(100dvh - 72px)",
        minWidth: 0,
        minHeight: 0,
        overflow: "hidden",
      }}
      onPointerDown={(e) => {
        e.stopPropagation(); // Keep the project window behind this one
        onActivate();
      }}
    >
      {/* Window Titlebar */}
      <div
        className="window-titlebar cursor-move"
        onPointerDown={startDrag}
      >
        <div className="flex items-center space-x-2">
          <span>{image.alt}</span>
        </div>
        <div className="flex space-x-1">
          {/* Minimize Button */}
          <button
            className="w-7 h-7 bg-yellow-600 border-2 border-yellow-800 flex items-center justify-center text-lg font-bold hover:bg-yellow-500 transition-colors cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            style={{
              boxShadow: "inset 1px 1px 0 #ffff80, inset -1px -1px 0 #808000",
              borderRadius: "4px",
            }}
          >
            −
          </button>
          {/* Close Button */}
          <button
            className="w-7 h-7 bg-red-600 border-2 border-red-800 flex items-center justify-center text-white text-lg font-bold hover:bg-red-400 transition-colors cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            style={{
              boxShadow: "inset 1px 1px 0 #ff8080, inset -1px -1px 0 #800000",
              borderRadius: "4px",
            }}
          >
            ×
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="window-content relative overflow-hidden">
        <div className="w-full h-full flex items-center justify-center p-4">
          <Image
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            className="max-w-full max-h-full object-contain gallery-image"
            style={{
              filter: "none",
              imageRendering: "auto",
            }}
          />
        </div>
      </div>
    </div>
  );

  return createPortal(windowContent, document.body);
}

export default function ProjectImageGallery({ images, className = "" }: ProjectImageGalleryProps) {
  const [openWindows, setOpenWindows] = useState<{
    [key: string]: {
      image: ProjectImage;
      position: { x: number; y: number };
      zIndex: number;
    };
  }>({});

  const openImageWindow = (image: ProjectImage, index: number) => {
    const windowId = `image-${index}`;

    // Clear all existing windows first - same as project windows
    setOpenWindows({});

    const windowSize = getResponsiveWindowSize();
    const position = clampWindowPosition(
      (window.innerWidth - windowSize.width) / 2,
      (window.innerHeight - windowSize.height) / 2,
      windowSize,
      window.innerWidth,
      window.innerHeight,
    );

    setOpenWindows(prev => ({
      ...prev,
      [windowId]: {
        image,
        position,
        zIndex: nextZIndex(),
      },
    }));
  };

  const closeImageWindow = (windowId: string) => {
    setOpenWindows(prev => {
      const newWindows = { ...prev };
      delete newWindows[windowId];
      return newWindows;
    });
  };

  const activateImageWindow = (windowId: string) => {
    const zIndex = nextZIndex();
    setOpenWindows(prev =>
      prev[windowId] ? { ...prev, [windowId]: { ...prev[windowId], zIndex } } : prev
    );
  };

  const minimizeImageWindow = (windowId: string) => {
    // For now, just close the window (minimize functionality can be added later)
    closeImageWindow(windowId);
  };

  if (images.length === 0) return null;

  return (
    <>
      {/* Masonry Gallery */}
      <div className={`project-image-gallery ${className}`}>
        <div className="gallery-grid">
          {/* First image in first column */}
          <div
            className="gallery-slot gallery-slot-first cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => openImageWindow(images[0], 0)}
          >
            <Image
              src={images[0].src}
              alt={images[0].alt}
              width={images[0].width}
              height={images[0].height}
              className="w-full h-full object-cover rounded-sm gallery-image"
              style={{
                border: "2px outset #ffffff",
                borderTopColor: "#c0c0c0",
                borderLeftColor: "#c0c0c0",
                filter: "none",
                imageRendering: "auto",
                objectPosition: "top",
              }}
            />
          </div>

          {/* Second image in second column (spans both rows) */}
          {images[1] && (
            <div
              className="gallery-slot gallery-slot-second cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => openImageWindow(images[1], 1)}
            >
              <Image
                src={images[1].src}
                alt={images[1].alt}
                width={images[1].width}
                height={images[1].height}
                className="w-full h-full object-cover rounded-sm gallery-image"
                style={{
                  border: "2px outset #ffffff",
                  borderTopColor: "#c0c0c0",
                  borderLeftColor: "#c0c0c0",
                  filter: "none",
                  imageRendering: "auto",
                  objectPosition: "top",
                }}
              />
            </div>
          )}

          {/* Third image (thumbnail) in first column, below first image */}
          {images[2] && (
            <div
              className="gallery-slot gallery-slot-third cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => openImageWindow(images[2], 2)}
            >
              <Image
                src={images[2].src}
                alt={images[2].alt}
                width={images[2].width}
                height={images[2].height}
                className="w-full h-full object-cover rounded-sm gallery-image"
                style={{
                  border: "2px outset #ffffff",
                  borderTopColor: "#c0c0c0",
                  borderLeftColor: "#c0c0c0",
                  filter: "none",
                  imageRendering: "auto",
                  objectPosition: "top",
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Image Windows */}
      {Object.entries(openWindows).map(([windowId, windowData]) => (
        <ImageWindow
          key={windowId}
          image={windowData.image}
          onClose={() => closeImageWindow(windowId)}
          onMinimize={() => minimizeImageWindow(windowId)}
          onActivate={() => activateImageWindow(windowId)}
          position={windowData.position}
          zIndex={windowData.zIndex}
        />
      ))}

      {/* Responsive styles */}
      <style jsx>{`
        .project-image-gallery {
          margin: 2rem 0;
        }

        .gallery-image {
          image-rendering: auto !important;
        }

        .gallery-grid {
          display: grid;
          gap: 1rem;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          grid-template-areas:
            "first second"
            "third second";
          align-items: stretch;
        }

        .gallery-slot {
          aspect-ratio: 32 / 24;
          overflow: hidden;
          min-width: 0;
        }

        .gallery-slot-first {
          grid-area: first;
        }

        .gallery-slot-second {
          grid-area: second;
        }

        .gallery-slot-third {
          grid-area: third;
        }

        @media (max-width: 768px) {
          .gallery-grid {
            grid-template-columns: minmax(0, 1fr);
            grid-template-areas:
              "first"
              "second"
              "third";
          }
        }

        @media (max-width: 480px) {
          .project-image-gallery {
            margin: 1rem 0;
          }
        }
      `}</style>
    </>
  );
}
