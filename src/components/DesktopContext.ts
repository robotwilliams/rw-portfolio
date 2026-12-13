"use client";

import { createContext, type ReactNode } from "react";
import type { WindowSize } from "@/lib/window-layout";
import type { IconName } from "./PixelIcon";

export interface DesktopApp {
  id: string;
  title: string;
  icon: IconName;
  content: ReactNode;
  onClose?: () => void;
  /** Dialogs fit their message and stay put */
  isDialog?: boolean;
  /** Starting size on a large screen. Small screens still fill the viewport. */
  size?: WindowSize;
}

// Lets anything on the desktop open and close windows.
// Opening an app that is already open updates its window.
export const DesktopContext = createContext<{
  openWindow: (app: DesktopApp) => void;
  closeWindow: (app: Pick<DesktopApp, "id" | "onClose">) => void;
}>({ openWindow: () => {}, closeWindow: () => {} });
