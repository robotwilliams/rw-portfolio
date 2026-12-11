import { BOOT_LINES } from "@/lib/boot-messages";

describe("boot messages", () => {
  it("keeps the log short, with no repeated lines", () => {
    const texts = BOOT_LINES.map(({ text }) => text);
    expect(texts.length).toBeLessThanOrEqual(14);
    expect(new Set(texts).size).toBe(texts.length);
  });

  it("fits every line on a 320px phone", () => {
    BOOT_LINES.forEach(({ kind, text, status }) => {
      const prompt = kind === "command" ? "$ " : "";
      const result = status ? ` [ ${status} ]` : "";
      expect((prompt + text + result).length).toBeLessThanOrEqual(36);
    });
  });
});
