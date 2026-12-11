"use client";

import { createContext, type ReactNode } from "react";
import type { IconName } from "./PixelIcon";

export interface DesktopApp {
  id: string;
  title: string;
  icon: IconName;
  content: ReactNode;
}

// Lets anything on the desktop open a window of its own
export const OpenWindowContext = createContext<(app: DesktopApp) => void>(() => {});
