import { sendGTMEvent } from "@next/third-parties/google";
import { type RefObject, useCallback, useEffect, useRef } from "react";

// Everything an event can say. Tag Manager remembers old values,
// so each event clears the ones it doesn't use.
const NO_DETAILS = {
  app: undefined,
  button_name: undefined,
  form_problem: undefined,
  image_number: undefined,
  metric_name: undefined,
  metric_rating: undefined,
  metric_value: undefined,
  open_number: undefined,
  opened_from: undefined,
  project: undefined,
  seconds: undefined,
  setting: undefined,
  setting_value: undefined,
  source_window: undefined,
  video: undefined,
  window_name: undefined,
};

type Details = Partial<Record<keyof typeof NO_DETAILS, string | number>>;

export const track = (event: string, details?: Details) =>
  sendGTMEvent({ ...NO_DETAILS, ...details, event });

// Where an element sits, for counting where things happen:
// its window, a named part of the taskbar, or else the desktop
export const placeOf = (el: Element | null) =>
  el?.closest("[data-place]")?.getAttribute("data-place") ?? "Desktop";

// A counted button goes by its data-track name, else its label, else its text
export const trackedName = (el: Element) =>
  el.getAttribute("data-track") || el.getAttribute("aria-label") || el.textContent?.trim() || "";

// Counts an app once, the first time somebody uses it after it opens
export function useCountFirstUse(app: string) {
  const counted = useRef(false);

  return useCallback(() => {
    if (counted.current) return;

    counted.current = true;
    track("app_use", { app });
  }, [app]);
}

const TIME_MARKS = [10, 30, 60, 180];
const PROJECT_INTEREST = 30;

// Counts how long a window stays in front while somebody can see it.
// Each mark is sent as it passes, so closing the tab loses nothing.
export function useCountWindowTime(
  windowRef: RefObject<HTMLElement | null>,
  name: string,
  { isCounting, isProject }: { isCounting: boolean; isProject: boolean }
) {
  const seconds = useRef(0);

  useEffect(() => {
    if (!isCounting) return;

    const timer = setInterval(() => {
      // The boot screen keeps the desktop inert until it ends
      if (document.hidden || windowRef.current?.closest("[inert]")) return;

      seconds.current += 1;
      if (!TIME_MARKS.includes(seconds.current)) return;

      track("window_time", { window_name: name, seconds: seconds.current });
      if (isProject && seconds.current === PROJECT_INTEREST) {
        track("project_interest", { project: name });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [windowRef, name, isCounting, isProject]);
}

const RAPID_CLICKS = 3;
const RAPID_GAP_MS = 500;
const RAPID_PX = 30;

// Says when a click is the third quick one in a row in the same spot
export function useRapidClicks() {
  const last = useRef({ clientX: 0, clientY: 0, timeStamp: -Infinity, count: 0 });

  return useCallback(
    ({ clientX, clientY, timeStamp }: Pick<MouseEvent, "clientX" | "clientY" | "timeStamp">) => {
      const isInARow =
        timeStamp - last.current.timeStamp < RAPID_GAP_MS &&
        Math.hypot(clientX - last.current.clientX, clientY - last.current.clientY) < RAPID_PX;
      const count = isInARow ? last.current.count + 1 : 1;

      last.current = { clientX, clientY, timeStamp, count };
      return count === RAPID_CLICKS;
    },
    []
  );
}
