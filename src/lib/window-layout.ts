export type WindowSize = {
  width: number;
  height: number;
};

export type WindowPosition = {
  x: number;
  y: number;
};

/** Space kept clear for the taskbar and a small gap above it. */
export const TASKBAR_RESERVE = 72;

/** Gap between a window edge and the screen edge. */
export const VIEWPORT_GUTTER = 16;

const BASE_WIDTH = 850;
const BASE_HEIGHT = 550;

function readScreen(): { width: number; height: number } {
  if (typeof window === "undefined") {
    return { width: 1200, height: 800 };
  }

  return { width: window.innerWidth, height: window.innerHeight };
}

export function getViewportLimits(screenWidth: number, screenHeight: number): WindowSize {
  return {
    width: Math.max(220, screenWidth - VIEWPORT_GUTTER * 2),
    height: Math.max(140, screenHeight - TASKBAR_RESERVE),
  };
}

/** Shrinks a preferred size so the window stays on screen above the taskbar. */
export function fitToViewport(
  size: WindowSize,
  screenWidth: number,
  screenHeight: number,
): WindowSize {
  const limits = getViewportLimits(screenWidth, screenHeight);

  return {
    width: Math.round(Math.min(size.width, limits.width)),
    height: Math.round(Math.min(size.height, limits.height)),
  };
}

export function clampWindowPosition(
  x: number,
  y: number,
  size: WindowSize,
  screenWidth: number,
  screenHeight: number,
): WindowPosition {
  const maxX = Math.max(0, screenWidth - size.width - VIEWPORT_GUTTER);
  const maxY = Math.max(0, screenHeight - size.height - TASKBAR_RESERVE);

  return {
    x: Math.min(Math.max(0, x), maxX),
    y: Math.min(Math.max(0, y), maxY),
  };
}

/**
 * Preferred window size for the current screen.
 * Large desktops keep the original sizes. Short screens, including a phone
 * turned sideways or a fold cover display, are capped to the real viewport.
 */
export function getResponsiveWindowSize(
  screenWidth?: number,
  screenHeight?: number,
): WindowSize {
  const screen = readScreen();
  const width = screenWidth ?? screen.width;
  const height = screenHeight ?? screen.height;
  const availableHeight = Math.max(140, height - TASKBAR_RESERVE);
  const limits = getViewportLimits(width, height);

  let preferred: WindowSize;

  // Cover displays and landscape phones. Fit the real short side first.
  if (height <= 480) {
    preferred = {
      width: Math.min(limits.width, width <= 600 ? width - VIEWPORT_GUTTER * 2 : Math.floor(BASE_WIDTH * 0.75)),
      height: Math.floor(availableHeight * 0.94),
    };
    return fitToViewport(preferred, width, height);
  }

  if (width <= 360) {
    preferred = {
      width: Math.min(300, limits.width),
      height: Math.floor(availableHeight * 0.88),
    };
  } else if (width <= 480) {
    preferred = {
      width: Math.min(340, limits.width),
      height: Math.floor(availableHeight * 0.88),
    };
  } else if (width <= 600) {
    preferred = {
      width: Math.min(400, limits.width),
      height: Math.floor(availableHeight * 0.86),
    };
  } else if (width <= 768) {
    const widthScale = Math.max(0.6, width / 768);
    preferred = {
      width: Math.floor(BASE_WIDTH * widthScale),
      height: Math.floor(availableHeight * 0.82),
    };
  } else if (width <= 1024) {
    const widthScale = Math.max(0.75, width / 1024);
    preferred = {
      width: Math.floor(BASE_WIDTH * widthScale),
      height: Math.min(BASE_HEIGHT, Math.floor(availableHeight * 0.78)),
    };
  } else if (width < 1200) {
    const scale = Math.max(0.7, width / 1200);
    preferred = {
      width: Math.floor(BASE_WIDTH * scale),
      height: Math.floor(BASE_HEIGHT * scale),
    };
  } else if (width >= 1400) {
    const scale = Math.min(1.4, width / 1400);
    preferred = {
      width: Math.floor(BASE_WIDTH * scale),
      height: Math.floor(BASE_HEIGHT * scale),
    };
  } else {
    preferred = { width: BASE_WIDTH, height: BASE_HEIGHT };
  }

  return fitToViewport(preferred, width, height);
}

let topZIndex = 0;

// Every window takes its z-index from here, so the last one opened or clicked is on top
export function nextZIndex(): number {
  topZIndex += 1;
  return topZIndex;
}
