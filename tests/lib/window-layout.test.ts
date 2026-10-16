import {
  clampWindowPosition,
  getResponsiveWindowSize,
  TASKBAR_RESERVE,
  VIEWPORT_GUTTER,
} from "@/lib/window-layout";

describe("window layout", () => {
  it("keeps the original desktop window size", () => {
    expect(getResponsiveWindowSize(1200, 800)).toEqual({
      width: 850,
      height: 550,
    });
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
