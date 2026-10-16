import {
  COMPACT_BOOT_MESSAGES,
  DESKTOP_BOOT_MESSAGES,
  getBootMessages,
  shouldUseCompactBoot,
} from "@/lib/boot-messages";

describe("boot messages", () => {
  it("keeps the desktop ASCII boot log on large screens", () => {
    expect(shouldUseCompactBoot(1200, 800)).toBe(false);
    expect(getBootMessages(1200, 800)).toBe(DESKTOP_BOOT_MESSAGES);
    expect(DESKTOP_BOOT_MESSAGES.some((line) => line.includes("__"))).toBe(true);
  });

  it("uses the compact boot log on phones", () => {
    expect(shouldUseCompactBoot(390, 844)).toBe(true);
    expect(getBootMessages(390, 844)).toBe(COMPACT_BOOT_MESSAGES);
    expect(COMPACT_BOOT_MESSAGES.some((line) => line.includes("__"))).toBe(false);
  });

  it("uses the compact boot log on short fold covers", () => {
    expect(shouldUseCompactBoot(512, 260)).toBe(true);
    expect(getBootMessages(512, 260)).toBe(COMPACT_BOOT_MESSAGES);
  });
});
