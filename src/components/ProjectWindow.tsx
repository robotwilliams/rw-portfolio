/**
 * ProjectWindow Component
 *
 * A draggable RobotOS-style window that displays detailed project information.
 * This component is used within the work page to show individual project details
 * when users click on project icons in the main work grid.
 *
 * Features:
 * - Authentic RobotOS window styling with title bar and controls
 * - Draggable window that can be moved around the screen
 * - Window activation and z-index management
 * - Project content rendering with markdown-to-HTML conversion
 * - Project metadata display (client, duration, date, technologies)
 * - Live site and GitHub links when available
 * - Gallery display for project images
 * - Close button to dismiss the window
 *
 * The window integrates with the parent component's window management system
 * to ensure only one project window is open at a time and proper window
 * stacking behavior.
 */

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import PageLayout, {
  ContentSection,
  InfoCard,
  InfoGrid,
  LinkButton,
  LinkGrid,
} from "./PageLayout";
import ProjectImageGallery from "./ProjectImageGallery";
import WindowLoader from "./WindowLoader";

import { clampWindowPosition, getResponsiveWindowSize, getViewportLimits } from "@/lib/window-layout";
import { ProjectWindowProps } from "@/types";

export default function ProjectWindow({
  project,
  onClose,
  isActive = false,
  onActivate,
  position: externalPosition,
  onMove,
}: ProjectWindowProps) {
  const [htmlContent, setHtmlContent] = useState<string>("");
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [loading, setLoading] = useState(true);
  // const [isHovered, setIsHovered] = useState(false);
  const [position, setPosition] = useState(() => {
    // Use external position if provided, otherwise calculate default
    if (externalPosition) {
      return externalPosition;
    }

    const windowSize = getResponsiveWindowSize();
    const cascadeOffset = 35;

    // Center the window on screen
    const baseX = Math.max(0, (window.innerWidth - windowSize.width) / 2);
    const baseY = Math.max(0, (window.innerHeight - windowSize.height) / 2);

    // Add cascade offset for multiple windows
    const x = baseX + cascadeOffset;
    const y = baseY + cascadeOffset;

    // Ensure window doesn't go off-screen (leave space for taskbar)
    const maxX = Math.max(0, window.innerWidth - windowSize.width - 20);
    const maxY = Math.max(0, window.innerHeight - windowSize.height - 80); // Taskbar height is ~52px, so leave 80px margin

    return {
      x: Math.min(Math.max(0, x), maxX),
      y: Math.min(Math.max(0, y), maxY),
    };
  });

  const [windowSize, setWindowSize] = useState(() => getResponsiveWindowSize());
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });

  // Handle window resize to keep window responsive
  useEffect(() => {
    const handleWindowResize = () => {
      const newWindowSize = getResponsiveWindowSize();
      setWindowSize(newWindowSize);

      // Maintain cascading position while scaling
      const cascadeOffset = 35;
      const baseX = Math.max(0, (window.innerWidth - newWindowSize.width) / 2);
      const baseY =
        Math.max(0, (window.innerHeight - newWindowSize.height) / 2) - 50;

      const x = baseX + cascadeOffset;
      const y = baseY + cascadeOffset;

      // Ensure window doesn't go off-screen with proper margins (leave space for taskbar)
      const maxX = Math.max(0, window.innerWidth - newWindowSize.width - 20);
      const maxY = Math.max(0, window.innerHeight - newWindowSize.height - 80); // Taskbar height is ~52px, so leave 80px margin

      setPosition({
        x: Math.min(Math.max(0, x), maxX),
        y: Math.min(Math.max(0, y), maxY),
      });
    };

    window.addEventListener("resize", handleWindowResize);
    return () => window.removeEventListener("resize", handleWindowResize);
  }, []);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const nextPosition = clampWindowPosition(
          e.clientX - dragOffset.x,
          e.clientY - dragOffset.y,
          windowSize,
          window.innerWidth,
          window.innerHeight,
        );

        setPosition(nextPosition);
        onMove?.(nextPosition.x, nextPosition.y);
      } else if (isResizing) {
        const deltaX = e.clientX - resizeStart.x;
        const deltaY = e.clientY - resizeStart.y;
        const limits = getViewportLimits(window.innerWidth, window.innerHeight);
        const maxWidth = Math.max(220, Math.min(limits.width, window.innerWidth - position.x - 16));
        const maxHeight = Math.max(160, Math.min(limits.height, window.innerHeight - position.y - 72));

        setWindowSize({
          width: Math.min(Math.max(220, resizeStart.width + deltaX), maxWidth),
          height: Math.min(Math.max(160, resizeStart.height + deltaY), maxHeight),
        });
      }
    };

    const handlePointerUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener("pointermove", handlePointerMove);
      document.addEventListener("pointerup", handlePointerUp);
      document.addEventListener("pointercancel", handlePointerUp);
    }

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [isDragging, dragOffset, isResizing, resizeStart, windowSize, position.x, position.y, onMove]);

  useEffect(() => {
    const convertMarkdown = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/content/markdown", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ markdown: project.content }),
        });

        const result = await response.json();
        if (result.success) {
          setHtmlContent(result.data);
        }
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.error("Error converting markdown:", error);
        }
      } finally {
        setLoading(false);
      }
    };
    convertMarkdown();
  }, [project.content]);

  const capturePointer = (e: React.PointerEvent<HTMLElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic events have no active pointer. Document listeners still run.
    }
  };

  const startDrag = (e: React.PointerEvent<HTMLElement>) => {
    const target = e.target;
    if (target instanceof Element && target.closest("button")) {
      return;
    }
    if (e.pointerType === "mouse" && e.button !== 0) {
      return;
    }

    e.preventDefault();
    capturePointer(e);
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const startResize = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();
    capturePointer(e);
    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: windowSize.width,
      height: windowSize.height,
    });
  };

  const windowContent = (
    <>
      <div
        className={`retro-window fixed ${isActive ? "active" : ""}`}
        style={{
          left: position.x,
          top: position.y,
          width: windowSize.width,
          height: windowSize.height,
          zIndex: 999, // Higher than main windows but lower than taskbar (1000)
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (onActivate) {
            onActivate();
          }
        }}
      >
        {/* Window Titlebar */}
        <div
          className={`window-titlebar cursor-move ${isActive ? "active" : ""}`}
          onPointerDown={(e) => {
            startDrag(e);
            if (onActivate) {
              onActivate();
            }
          }}
        >
          <div className="flex items-center space-x-2">
            <span>{project.title}</span>
          </div>
          <div className="flex space-x-1">
            {/* Minimize Button */}
            <button
              className="w-7 h-7 bg-yellow-600 border-2 border-yellow-800 flex items-center justify-center text-lg font-bold hover:bg-yellow-500 transition-colors cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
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
        <div
          className="window-content relative"
          style={{ overflow: loading ? 'hidden' : 'auto' }}
        >
          {/* Loader Overlay */}
          {loading && (
            <div className="window-loader-overlay">
              <WindowLoader isLoading={true} />
            </div>
          )}
          {/* Main Content (hidden under overlay while loading) */}
          <PageLayout
            page="project"
            title={project.title}
            description={project.description}
            icon="/images/rw-site-icon-folder-close.png"
          >
            {/* Project Meta */}
            <ContentSection title="Project Overview" icon="📁">
              <InfoGrid columns={3}>
                <InfoCard title="Client">
                  {project.client}
                </InfoCard>
                <InfoCard title="Duration">
                  {project.duration}
                </InfoCard>
                <InfoCard title="Date">
                  {new Date(project.date).toLocaleDateString()}
                </InfoCard>
              </InfoGrid>
            </ContentSection>

            {/* Project Gallery */}
            {project.gallery && project.gallery.length > 0 && (
              <ContentSection title="Project Gallery" icon="🖼️">
                <ProjectImageGallery images={project.gallery} />
              </ContentSection>
            )}

            {/* Project Links */}
            <ContentSection title="Project Links" icon="🔗">
              <LinkGrid>
                {project.live_url && (
                  <LinkButton href={project.live_url}>
                    View Live Site
                  </LinkButton>
                )}
                {project.github_url && (
                  <LinkButton href={project.github_url}>
                    View Code
                  </LinkButton>
                )}
              </LinkGrid>
            </ContentSection>

            {/* Project Content */}
            <ContentSection title="Project Details" icon="📄">
              <div
                className="prose prose-sm max-w-none text-[#000000]"
                style={
                  {
                    // Tailwind prose overrides
                    "--tw-prose-body": "#000000",
                    "--tw-prose-headings": "#000080",
                    "--tw-prose-links": "#000080",
                  } as React.CSSProperties
                }
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            </ContentSection>

            {/* Technologies Used */}
            <ContentSection title="Technologies Used" icon="🔧">
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 bg-[#ffffff] border border-[#808080] text-[#000000] font-medium text-xs"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </ContentSection>
          </PageLayout>
        </div>

        {/* Resize Handle - Windows 11 style */}
        <div
          className="window-resize-handle cursor-se-resize"
          onPointerDown={startResize}
          style={{
            position: "absolute",
            bottom: "0",
            right: "0",
            width: "25px",
            height: "25px",
            background: "#c0c0c0",
            cursor: "se-resize",
            zIndex: 20,
            boxShadow: "inset 1px 1px 0 #ffffff, inset -1px -1px 0 #808080",
            clipPath: "polygon(100% 0%, 0% 100%, 100% 100%)",
            backgroundImage: "radial-gradient(circle, #ffffff 1px, transparent 1px)",
            backgroundSize: "4px 4px",
          }}
        />
      </div>
    </>
  );

  if (!mounted) return null;

  return createPortal(windowContent, document.body);
}
