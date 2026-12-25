import { formatTime, isValidSlug, slugify, splitCategories } from "@/lib/utils";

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

describe("formatTime", () => {
  it.each([[0, "0:00"], [9.9, "0:09"], [65, "1:05"], [600, "10:00"]])("%s is %s", (seconds, time) =>
    expect(formatTime(seconds)).toBe(time)
  );
});

describe("slugify", () => {
  it.each([["My Clip!", "my-clip"], ["Rob's Café  2", "robs-cafe-2"], ["!!!", ""]])("%s is %s", (title, slug) =>
    expect(slugify(title)).toBe(slug)
  );
});
