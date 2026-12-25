"use client";

import { CSSProperties, useEffect, useRef, useState } from "react";
import { track, useCountWindowTime } from "@/lib/track";
import {
  clampWindowPosition,
  getCascadedPosition,
  getPreferredWindowSize,
  getResponsiveWindowSize,
  getViewportLimits,
  TASKBAR_RESERVE,
  VIEWPORT_GUTTER,
  type WindowSize,
} from "@/lib/window-layout";
import type { IconName } from "./PixelIcon";
import WindowLoader from "./WindowLoader";
import WindowTitlebar from "./WindowTitlebar";

const LOADING_MS = 400;
const MIN_WIDTH = 220;
const MIN_HEIGHT = 160;

interface RetroWindowProps {
  title: string;
  place?: string;
  icon: IconName;
  index: number;
  zIndex: number;
  isActive: boolean;
  isMinimized: boolean;
  isDialog?: boolean;
  size?: WindowSize;
  onActivate: () => void;
  onMinimize: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

function getDefaultFrame(index: number, size?: WindowSize) {
  const fitted = size ? getPreferredWindowSize(size) : getResponsiveWindowSize();
  return { ...fitted, ...getCascadedPosition(fitted, index) };
}

// Reports how far the pointer has moved until it is released
function trackPointer(
  e: React.PointerEvent<HTMLElement>,
  onMove: (deltaX: number, deltaY: number) => void
) {
  const { pointerId, clientX, clientY } = e;
  const target: HTMLElement = e.currentTarget;
  const listeners = new AbortController();
  const { signal } = listeners;
  const stop = () => listeners.abort();

  e.preventDefault();
  target.setPointerCapture(pointerId);
  target.addEventListener(
    "pointermove",
    (move) => onMove(move.clientX - clientX, move.clientY - clientY),
    { signal }
  );
  target.addEventListener("pointerup", stop, { signal });
  target.addEventListener("pointercancel", stop, { signal });
}

// A desktop window that can be dragged, resized, minimized and closed
export default function RetroWindow({
  title,
  place = title,
  icon,
  index,
  zIndex,
  isActive,
  isMinimized,
  isDialog = false,
  size,
  onActivate,
  onMinimize,
  onClose,
  children,
}: RetroWindowProps) {
  const [frame, setFrame] = useState(() => getDefaultFrame(index, size));
  const [isLoading, setIsLoading] = useState(true);
  const windowRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const countedHalfway = useRef(false);

  useCountWindowTime(windowRef, place, {
    isCounting: isActive && !isDialog,
    isProject: icon === "folder",
  });

  // Keyboard focus follows the active window
  useEffect(() => {
    const element = windowRef.current;
    if (isActive && !element?.contains(document.activeElement)) {
      element?.focus({ preventScroll: true });
    }
  }, [isActive]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), LOADING_MS);
    return () => clearTimeout(timer);
  }, []);

  // Counts the window as read once, when somebody scrolls to the end of it.
  // A window too short to scroll does not count.
  useEffect(() => {
    const content = contentRef.current;
    const end = endRef.current;

    if (isDialog || !content || !end || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || content.scrollHeight <= content.clientHeight) return;

        track("window_read", { window_name: place });
        observer.disconnect();
      },
      { root: content }
    );

    observer.observe(end);
    return () => observer.disconnect();
  }, [place, isDialog]);

  // Counts once when somebody scrolls to the middle.
  // A window that shows the middle from the start does not count.
  const countHalfway = ({ currentTarget }: React.UIEvent<HTMLElement>) => {
    const { scrollTop, clientHeight, scrollHeight } = currentTarget;
    const middle = scrollHeight / 2;
    if (isDialog || countedHalfway.current || clientHeight >= middle) return;
    if (scrollTop + clientHeight < middle) return;

    countedHalfway.current = true;
    track("window_halfway", { window_name: place });
  };

  useEffect(() => {
    let screen = `${window.innerWidth} ${window.innerHeight}`;

    // A video that fills the screen and comes back leaves the window as it was
    const handleResize = () => {
      if (document.fullscreenElement) return;

      const next = `${window.innerWidth} ${window.innerHeight}`;
      if (next !== screen) setFrame(getDefaultFrame(index, size));
      screen = next;
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [index, size]);

  const startDrag = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || (e.target as Element).closest("button")) return;

    trackPointer(e, (deltaX, deltaY) => {
      const position = clampWindowPosition(
        frame.x + deltaX,
        frame.y + deltaY,
        frame,
        window.innerWidth,
        window.innerHeight
      );
      setFrame({ ...frame, ...position });
    });
  };

  const startResize = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;

    const limits = getViewportLimits(window.innerWidth, window.innerHeight);
    const maxWidth = Math.min(limits.width, window.innerWidth - frame.x - VIEWPORT_GUTTER);
    const maxHeight = Math.min(limits.height, window.innerHeight - frame.y - TASKBAR_RESERVE);

    trackPointer(e, (deltaX, deltaY) =>
      setFrame({
        ...frame,
        width: Math.min(maxWidth, Math.max(MIN_WIDTH, frame.width + deltaX)),
        height: Math.min(maxHeight, Math.max(MIN_HEIGHT, frame.height + deltaY)),
      })
    );
  };

  return (
    <section
      ref={windowRef}
      tabIndex={-1}
      role={isDialog ? "dialog" : undefined}
      className={`retro-window desktop-window ${isActive ? "active" : ""} ${isDialog ? "dialog-window" : ""} ${isMinimized ? "hidden" : ""}`}
      style={
        {
          "--x": `${frame.x}px`,
          "--y": `${frame.y}px`,
          "--w": `${frame.width}px`,
          "--h": `${frame.height}px`,
          zIndex,
        } as CSSProperties
      }
      aria-label={title}
      data-place={place}
      onPointerDown={onActivate}
      onFocus={() => !isActive && onActivate()}
    >
      <WindowTitlebar
        title={title}
        icon={icon}
        onDragStart={isDialog ? undefined : startDrag}
        onMinimize={isDialog ? undefined : onMinimize}
        onClose={onClose}
      />
      <div
        ref={contentRef}
        className={`window-content ${isLoading ? "is-loading" : ""}`}
        onScroll={countHalfway}
      >
        {isLoading && <WindowLoader />}
        {children}
        <div ref={endRef} aria-hidden="true" />
      </div>
      {!isDialog && (
        <div
          className="window-resize-handle"
          onPointerDown={startResize}
          aria-hidden="true"
        />
      )}
    </section>
  );
}
