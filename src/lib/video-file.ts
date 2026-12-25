// Checks and prepares a video in the browser before it is uploaded

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

const MAX_COVER_WIDTH = 960;
const INDEX_BYTES = 4 * 1024 * 1024;

// The index of an MP4 names the format of the picture. It sits at the start or the end.
async function readIndex(file: File) {
  const parts = [file.slice(0, INDEX_BYTES), file.slice(-INDEX_BYTES)];
  return (await Promise.all(parts.map((part) => new Response(part).text()))).join("");
}

/** Says what is wrong with a video file, or nothing if every browser can play it. */
export async function findVideoProblem(file: File): Promise<string | null> {
  if (file.size > MAX_VIDEO_BYTES) return "That file is over 100 MB. Export a smaller one and try again.";

  // Newer phones record HEVC (hvc1 or hev1), which many browsers can't play
  const index = file.type === "video/mp4" ? await readIndex(file) : "";
  if (!index.includes("avc1") || /hvc1|hev1/.test(index)) {
    return "Some browsers can't play that file. Export it as an MP4 (H.264) and try again.";
  }
  return null;
}

/** Takes the frame on screen as a JPEG. */
export function takeCover(video: HTMLVideoElement): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, MAX_COVER_WIDTH / video.videoWidth);
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Couldn't make the cover picture."))),
      "image/jpeg",
      0.85
    )
  );
}
