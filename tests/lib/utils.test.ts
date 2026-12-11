import { isValidSlug } from "@/lib/utils";

describe("isValidSlug", () => {
  it.each(["about", "u3-studio", "sbn-philadelphia"])("accepts %p", (slug) => {
    expect(isValidSlug(slug)).toBe(true);
  });

  it.each(["../about", "a/b", "a\\b", "about.md", "About", "", "-a", "a\n", null, ["about"]])(
    "rejects %p",
    (slug) => {
      expect(isValidSlug(slug)).toBe(false);
    }
  );
});
