import { isValidSlug, splitCategories } from "@/lib/utils";

describe("splitCategories", () => {
  it("splits on commas and trims", () => {
    expect(splitCategories("Print, Design")).toEqual(["Print", "Design"]);
  });

  it("keeps a single category", () => {
    expect(splitCategories("Web Development")).toEqual(["Web Development"]);
  });
});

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
