/**
 * PageLoadWrapper Component
 *
 * Wraps the entire application and shows a retro terminal loading
 * animation on initial page load before revealing the main content.
 * Creates an authentic Windows 98 boot experience.
 */

"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { getBootMessages } from "@/lib/boot-messages";
import RetroLoading from "./RetroLoading";

interface PageLoadWrapperProps {
  children: React.ReactNode;
}

function subscribeToViewport(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange);
  return () => window.removeEventListener("resize", onStoreChange);
}

function getViewportKey() {
  return `${window.innerWidth}x${window.innerHeight}`;
}

export default function PageLoadWrapper({ children }: PageLoadWrapperProps) {
  const [isLoading, setIsLoading] = useState(true);
  const viewportKey = useSyncExternalStore(
    subscribeToViewport,
    getViewportKey,
    () => "1200x800"
  );
  const [width, height] = viewportKey.split("x").map(Number);
  const messages = getBootMessages(width, height);
  const compact = width < 720 || height < 560;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, compact ? 2200 : 3500);

    return () => clearTimeout(timer);
  }, [compact]);

  if (isLoading) {
    return (
      <div className="page-load-container">
        <div className="cloud-scene">
          <div className="cloud-layer" data-depth="0.2">
            <div className="cloud"></div>
          </div>
          <div className="cloud-layer" data-depth="0.5">
            <div className="cloud-two"></div>
          </div>
          <div className="cloud-layer" data-depth="0.4">
            <div className="cloud-three"></div>
          </div>
          <div className="cloud-layer" data-depth="0.2">
            <div className="cloud-four"></div>
          </div>
        </div>
        <div className="w-full max-w-2xl loading-container relative z-10">
          <RetroLoading
            messages={messages}
            duration={compact ? 1800 : 3000}
          />
        </div>
      </div>
    );
  }

  return <div className="page-fade-in">{children}</div>;
}
