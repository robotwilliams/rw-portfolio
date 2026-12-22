"use client";

import { createContext, type ReactNode } from "react";
import type { WindowSize } from "@/lib/window-layout";
import type { WeatherKind } from "@/lib/weather";
import type { IconName } from "./PixelIcon";

export type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

/** What the Controls window picked. Anything left out is live. */
export interface Scenery {
  time?: TimeOfDay;
  kind?: WeatherKind;
}

export interface DesktopApp {
  id: string;
  title: string;
  /** What tracking calls the window, when its title would not say much */
  place?: string;
  icon: IconName;
  content: ReactNode;
  onClose?: () => void;
  /** Dialogs fit their message and stay put */
  isDialog?: boolean;
  /** Starting size on a large screen. Small screens still fill the viewport. */
  size?: WindowSize;
}

// Lets anything on the desktop open and close windows, and change the sky.
// Opening an app that is already open updates its window.
export const DesktopContext = createContext<{
  openWindow: (app: DesktopApp) => void;
  closeWindow: (app: Pick<DesktopApp, "id" | "onClose">) => void;
  scenery: Scenery;
  setScenery: (scenery: Scenery) => void;
}>({ openWindow: () => {}, closeWindow: () => {}, scenery: {}, setScenery: () => {} });
