import { sendGTMEvent } from "@next/third-parties/google";
import { useCallback, useRef } from "react";

// Where an element sits, for counting where things happen:
// its window, a named part of the taskbar, or else the desktop
export const placeOf = (el: Element | null) =>
  el?.closest(".desktop-window")?.getAttribute("aria-label") ??
  el?.closest("[data-place]")?.getAttribute("data-place") ??
  "Desktop";

// A counted button goes by its data-track name, else its label, else its text
export const trackedName = (el: Element) =>
  el.getAttribute("data-track") || el.getAttribute("aria-label") || el.textContent?.trim() || "";

// Counts an app once, the first time somebody uses it after it opens
export function useCountFirstUse(app: string) {
  const counted = useRef(false);

  return useCallback(() => {
    if (counted.current) return;

    counted.current = true;
    sendGTMEvent({ event: "app_use", app });
  }, [app]);
}
