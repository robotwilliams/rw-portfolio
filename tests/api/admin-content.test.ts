/**
 * @jest-environment node
 */
import fs from "fs";
import os from "os";
import path from "path";
import { del } from "@vercel/blob";
import { NextRequest } from "next/server";
import { POST as save } from "@/app/api/admin/save-content/route";
import { DELETE, GET, POST as allowUpload } from "@/app/api/admin/videos/route";
import { isAuthenticated } from "@/lib/admin-auth-server";

jest.mock("@vercel/blob", () => ({ del: jest.fn() }));
jest.mock("@vercel/blob/client", () => ({
  // Stands in for Vercel, which asks the site before each upload
  handleUpload: jest.fn(({ body, onBeforeGenerateToken }) => onBeforeGenerateToken(body.pathname)),
}));
jest.mock("@/lib/markdown", () => ({ getAllVideos: () => [] }));
jest.mock("@/lib/admin-auth-server", () => {
  const isAuthenticated = jest.fn();
  return {
    isAuthenticated,
    requireAuth: async () =>
      (await isAuthenticated())
        ? { authenticated: true }
        : { authenticated: false, response: new Response(null, { status: 401 }) },
  };
});

const request = (body: object, method = "POST") =>
  new NextRequest("http://localhost/api", { method, body: JSON.stringify(body) });

const video = {
  type: "video",
  slug: "eggnog",
  frontmatter: { title: "Eggnog", src: "https://files.test/a.mp4", poster: "https://files.test/a.jpg" },
  content: "Words",
};

const mockFetch = jest.fn();
const env = { ...process.env };
let folder: string;

beforeEach(() => {
  jest.clearAllMocks();
  mockFetch.mockReset();
  global.fetch = mockFetch;
  process.env = { ...env };
  jest.spyOn(console, "error").mockImplementation(() => {});
  jest.mocked(isAuthenticated).mockResolvedValue(true);
  folder = fs.mkdtempSync(path.join(os.tmpdir(), "content-"));
  jest.spyOn(process, "cwd").mockReturnValue(folder);
});

afterEach(() => {
  jest.restoreAllMocks();
  process.env = env;
  fs.rmSync(folder, { recursive: true });
});

const saved = () => path.join(folder, "content/videos/eggnog.md");

describe("without a login", () => {
  it("refuses everything", async () => {
    jest.mocked(isAuthenticated).mockResolvedValue(false);

    expect((await GET()).status).toBe(401);
    expect((await save(request(video))).status).toBe(401);
    expect((await DELETE(request({ slug: "eggnog" }, "DELETE"))).status).toBe(401);
    expect((await allowUpload(request({ pathname: "videos/a.mp4" }))).status).toBe(400);
  });
});

describe("on a computer", () => {
  it("saves a video, refuses a second with the same name and allows edits", async () => {
    expect((await save(request({ ...video, isNew: true }))).status).toBe(200);
    expect(fs.readFileSync(saved(), "utf8")).toContain("title: Eggnog");

    const second = await save(request({ ...video, isNew: true }));
    expect((await second.json()).error).toBe("A video with this title already exists.");
    expect((await save(request({ ...video, content: "" }))).status).toBe(200);
  });

  it("deletes the markdown and leaves the files the live site plays", async () => {
    await save(request({ ...video, isNew: true }));
    expect((await DELETE(request({ slug: "eggnog" }, "DELETE"))).status).toBe(200);
    expect(fs.existsSync(saved())).toBe(false);
    expect(del).not.toHaveBeenCalled();
  });

  it("does not bring back a deleted video", async () => {
    const response = await save(request(video));
    expect((await response.json()).error).toBe("This video was deleted.");
    expect(fs.existsSync(saved())).toBe(false);
  });

  it.each([
    ["title", { ...video, frontmatter: {}, content: "" }],
    ["type", { ...video, type: "constructor" }],
    ["slug", { ...video, slug: "../secrets" }],
  ])("refuses a bad %s", async (_, body) => {
    expect((await save(request(body))).status).toBe(400);
  });

  it("never runs settings hidden in the words", async () => {
    await save(request({ ...video, isNew: true, content: '---js\nglobalThis.ran = true\n---\nWords' }));
    expect(globalThis).not.toHaveProperty("ran");
  });
});

describe("on the live site", () => {
  const onGitHub = (text: string) => ({
    ok: true,
    status: 200,
    json: async () => ({ sha: "abc", content: Buffer.from(text).toString("base64") }),
  });

  beforeEach(() => Object.assign(process.env, { VERCEL: "1", GITHUB_TOKEN: "token" }));

  it("commits an edit over the current version", async () => {
    mockFetch.mockResolvedValueOnce(onGitHub("old")).mockResolvedValueOnce({ ok: true });
    expect((await save(request(video))).status).toBe(200);

    const [url, { method, body }] = mockFetch.mock.calls[1];
    expect(url).toContain("/contents/content/videos/eggnog.md");
    expect(method).toBe("PUT");
    expect(JSON.parse(body)).toMatchObject({ sha: "abc", message: "Update video: eggnog", branch: "main" });
  });

  it("removes the video from the site first and then its files", async () => {
    const text = "---\nsrc: https://files.test/a.mp4\nposter: https://files.test/a.jpg\n---\n";
    mockFetch.mockResolvedValueOnce(onGitHub(text)).mockResolvedValueOnce({ ok: true });
    await DELETE(request({ slug: "eggnog" }, "DELETE"));
    expect(del).toHaveBeenCalledWith(["https://files.test/a.mp4", "https://files.test/a.jpg"]);
  });

  it("says so when the files can't be deleted", async () => {
    mockFetch.mockResolvedValueOnce(onGitHub("---\nsrc: a\n---\n")).mockResolvedValueOnce({ ok: true });
    jest.mocked(del).mockRejectedValueOnce(new Error("No token"));
    const response = await DELETE(request({ slug: "eggnog" }, "DELETE"));
    expect((await response.json()).error).toMatch("still in Vercel Blob");
  });

  it("asks for the token when it is missing", async () => {
    delete process.env.GITHUB_TOKEN;
    expect((await (await save(request(video))).json()).error).toMatch("GITHUB_TOKEN");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("keeps the files when GitHub refuses", async () => {
    mockFetch
      .mockResolvedValueOnce(onGitHub("---\nsrc: a\n---\n"))
      .mockResolvedValueOnce({ ok: false, status: 409, json: async () => ({ message: "Conflict" }) });
    expect((await DELETE(request({ slug: "eggnog" }, "DELETE"))).status).toBe(500);
    expect(del).not.toHaveBeenCalled();
  });
});

describe("upload permission", () => {
  it("allows a video or a cover in the videos folder and nothing else", async () => {
    expect((await allowUpload(request({ pathname: "videos/my-clip.mp4" }))).status).toBe(200);
    expect((await allowUpload(request({ pathname: "videos/my-clip.jpg" }))).status).toBe(200);
    expect((await allowUpload(request({ pathname: "videos/page.html" }))).status).toBe(400);
    expect((await allowUpload(request({ pathname: "other/clip.mp4" }))).status).toBe(400);
  });
});
