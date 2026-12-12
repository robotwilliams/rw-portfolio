import { sceneScript } from "@/lib/scenes";

const loadPage = () => {
  new Function(sceneScript)();
  return document.documentElement.dataset.scene;
};

describe("scene picker", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => jest.restoreAllMocks());

  it("shows all three scenes and never the same one twice in a row", () => {
    const seen = Array.from({ length: 60 }, loadPage);
    expect(new Set(seen)).toEqual(new Set(["meadow", "city", "sea"]));
    seen.slice(1).forEach((scene, i) => expect(scene).not.toBe(seen[i]));
  });

  it("uses the scene named in the address", () => {
    window.history.replaceState(null, "", "/?scene=sea");
    expect([loadPage(), loadPage()]).toEqual(["sea", "sea"]);
  });

  it("ignores a scene that does not exist", () => {
    window.history.replaceState(null, "", "/?scene=moon");
    expect(["meadow", "city", "sea"]).toContain(loadPage());
  });

  it("still picks a scene when storage is blocked", () => {
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(["meadow", "city", "sea"]).toContain(loadPage());
  });
});
