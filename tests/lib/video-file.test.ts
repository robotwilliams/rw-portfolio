/**
 * @jest-environment node
 */
import { findVideoProblem, MAX_VIDEO_BYTES } from "@/lib/video-file";

const mp4 = (index: string, type = "video/mp4") => new File([index], "clip", { type });

describe("video check", () => {
  it("accepts an H.264 MP4", async () => {
    expect(await findVideoProblem(mp4("ftypisom avc1"))).toBeNull();
  });

  it.each([
    ["HEVC", mp4("ftypisom avc1 hvc1")],
    ["an unknown format", mp4("ftypisom")],
    ["a .mov file", mp4("avc1", "video/quicktime")],
  ])("refuses %s", async (_, file) => {
    expect(await findVideoProblem(file)).toMatch("H.264");
  });

  it("refuses a file that is too big", async () => {
    const file = mp4("avc1");
    Object.defineProperty(file, "size", { value: MAX_VIDEO_BYTES + 1 });
    expect(await findVideoProblem(file)).toMatch("100 MB");
  });
});
