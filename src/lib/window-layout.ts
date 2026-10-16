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
    height: Math.max(160, screenHeight - TASKBAR_RESERVE),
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
 * turned sideways, are capped so the window cannot hang off the bottom.
 */
export function getResponsiveWindowSize(
  screenWidth?: number,
  screenHeight?: number,
): WindowSize {
  const screen = readScreen();
  const width = screenWidth ?? screen.width;
  const height = screenHeight ?? screen.height;
  const availableHeight = height - 60 - 20;

  let preferred: WindowSize;

  if (width <= 360) {
    preferred = {
      width: 280,
      height: Math.max(400, Math.min(availableHeight * 0.85, availableHeight)),
    };
  } else if (width <= 480) {
    preferred = {
      width: 320,
      height: Math.max(450, Math.min(availableHeight * 0.85, availableHeight)),
    };
  } else if (width <= 600) {
    preferred = {
      width: 400,
      height: Math.max(500, Math.min(availableHeight * 0.85, availableHeight)),
    };
  } else if (width <= 768) {
    const widthScale = Math.max(0.6, width / 768);
    const targetHeight = Math.floor(availableHeight * 0.8);
    preferred = {
      width: Math.floor(BASE_WIDTH * widthScale),
      height: Math.max(500, targetHeight),
    };
  } else if (width <= 1024) {
    const widthScale = Math.max(0.75, width / 1024);
    const targetHeight = Math.floor(availableHeight * 0.75);
    preferred = {
      width: Math.floor(BASE_WIDTH * widthScale),
      height: Math.max(550, targetHeight),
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
