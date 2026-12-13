export type WindowSize = {
  width: number;
  height: number;
};

export type WindowPosition = {
  x: number;
  y: number;
};

/** Gap between a window edge and the screen edge. */
export const VIEWPORT_GUTTER = 16;

const TASKBAR_HEIGHT = 68;

/** Space kept clear for the taskbar and a small gap above it. */
export const TASKBAR_RESERVE = TASKBAR_HEIGHT + VIEWPORT_GUTTER;

const CASCADE_OFFSET = 35;

function clamp(value: number, min: number, max: number): number {
  return Math.round(Math.min(Math.max(value, min), max));
}

/** Largest window that fits the screen with a gutter on every side. */
export function getViewportLimits(screenWidth: number, screenHeight: number): WindowSize {
  return {
    width: Math.max(220, screenWidth - VIEWPORT_GUTTER * 2),
    height: Math.max(140, screenHeight - VIEWPORT_GUTTER - TASKBAR_RESERVE),
  };
}

export function clampWindowPosition(
  x: number,
  y: number,
  size: WindowSize,
  screenWidth: number,
  screenHeight: number,
): WindowPosition {
  return {
    x: clamp(x, 0, Math.max(0, screenWidth - size.width - VIEWPORT_GUTTER)),
    y: clamp(y, 0, Math.max(0, screenHeight - size.height - TASKBAR_RESERVE)),
  };
}

/** Small and short screens get the whole viewport, larger ones a share of it. */
export function getResponsiveWindowSize(
  screenWidth = window.innerWidth,
  screenHeight = window.innerHeight,
): WindowSize {
  const limits = getViewportLimits(screenWidth, screenHeight);

  if (screenWidth <= 768 || screenHeight <= 480) {
    return limits;
  }

  return {
    width: Math.min(limits.width, clamp(screenWidth * 0.68, 720, 1280)),
    height: Math.min(limits.height, clamp(screenHeight * 0.74, 480, 900)),
  };
}

/** A tool asks for a size. Phones and short screens still fill the viewport. */
export function getPreferredWindowSize(
  preferred: WindowSize,
  screenWidth = window.innerWidth,
  screenHeight = window.innerHeight,
): WindowSize {
  if (screenWidth <= 768 || screenHeight <= 480) {
    return getResponsiveWindowSize(screenWidth, screenHeight);
  }

  const limits = getViewportLimits(screenWidth, screenHeight);

  return {
    width: Math.min(limits.width, preferred.width),
    height: Math.min(limits.height, preferred.height),
  };
}

/** Centers a window above the taskbar. Each further index sits a step down and right. */
export function getCascadedPosition(
  size: WindowSize,
  index = 0,
  screenWidth = window.innerWidth,
  screenHeight = window.innerHeight,
): WindowPosition {
  const offset = index * CASCADE_OFFSET;

  return clampWindowPosition(
    (screenWidth - size.width) / 2 + offset,
    (screenHeight - TASKBAR_HEIGHT - size.height) / 2 + offset,
    size,
    screenWidth,
    screenHeight,
  );
}

let topZIndex = 0;

// Every window takes its z-index from here, so the last one opened or clicked is on top
export function nextZIndex(): number {
  topZIndex += 1;
  return topZIndex;
}
