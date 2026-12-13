import {
  clampWindowPosition,
  getCascadedPosition,
  getPreferredWindowSize,
  getResponsiveWindowSize,
  TASKBAR_RESERVE,
  VIEWPORT_GUTTER,
} from "@/lib/window-layout";

describe("window layout", () => {
  it("keeps a tool at the size it asked for", () => {
    expect(getPreferredWindowSize({ width: 332, height: 520 }, 1280, 800)).toEqual({
      width: 332,
      height: 520,
    });
  });

  it("fills the phone when a tool asks for a desktop size", () => {
    expect(getPreferredWindowSize({ width: 640, height: 560 }, 390, 844)).toEqual(
      getResponsiveWindowSize(390, 844),
    );
  });

  it("gives a desktop window a share of the screen", () => {
    expect(getResponsiveWindowSize(1280, 800)).toEqual({ width: 870, height: 592 });
  });

  it("caps a window on a huge screen", () => {
    expect(getResponsiveWindowSize(2560, 1440)).toEqual({ width: 1280, height: 900 });
  });

  it("fills a phone screen inside the gutters", () => {
    const size = getResponsiveWindowSize(390, 844);

    expect(size).toEqual({ width: 358, height: 744 });
    expect(getCascadedPosition(size, 2, 390, 844)).toEqual({ x: 16, y: 16 });
  });

  it("centers the first window and cascades the next", () => {
    const size = { width: 800, height: 400 };

    expect(getCascadedPosition(size, 0, 1200, 800)).toEqual({ x: 200, y: 166 });
    expect(getCascadedPosition(size, 1, 1200, 800)).toEqual({ x: 235, y: 201 });
  });

  it("keeps a tall phone window on screen", () => {
    const size = getResponsiveWindowSize(390, 844);

    expect(size.width).toBeLessThanOrEqual(390 - VIEWPORT_GUTTER * 2);
    expect(size.height).toBeLessThanOrEqual(844 - TASKBAR_RESERVE);
    expect(size.height).toBeGreaterThan(500);
  });

  it("shrinks a landscape phone window to the short screen", () => {
    const size = getResponsiveWindowSize(844, 390);

    expect(size.width).toBeLessThanOrEqual(844 - VIEWPORT_GUTTER * 2);
    expect(size.height).toBeLessThanOrEqual(390 - TASKBAR_RESERVE);
    expect(size.height).toBeLessThan(550);
  });

  it("fits a fold cover display", () => {
    const size = getResponsiveWindowSize(512, 260);

    expect(size.width).toBeLessThanOrEqual(512 - VIEWPORT_GUTTER * 2);
    expect(size.height).toBeLessThanOrEqual(260 - TASKBAR_RESERVE);
    expect(size.height).toBeGreaterThan(100);
  });

  it("shrinks a wide window when the screen is short", () => {
    const size = getResponsiveWindowSize(640, 360);

    expect(size.width).toBeLessThanOrEqual(640 - VIEWPORT_GUTTER * 2);
    expect(size.height).toBeLessThanOrEqual(360 - TASKBAR_RESERVE);
  });

  it("keeps a dragged window above the taskbar", () => {
    const position = clampWindowPosition(900, 700, { width: 400, height: 300 }, 844, 390);

    expect(position.x).toBeLessThanOrEqual(844 - 400 - VIEWPORT_GUTTER);
    expect(position.y).toBeLessThanOrEqual(390 - 300 - TASKBAR_RESERVE);
    expect(position.x).toBeGreaterThanOrEqual(0);
    expect(position.y).toBeGreaterThanOrEqual(0);
  });
});
