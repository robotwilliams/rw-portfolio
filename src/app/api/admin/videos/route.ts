import { isAuthenticated, requireAuth } from "@/lib/admin-auth-server";
import { deleteContentFile, isLive } from "@/lib/content-files";
import { getAllVideos } from "@/lib/markdown";
import { isValidSlug } from "@/lib/utils";
import { MAX_VIDEO_BYTES } from "@/lib/video-file";
import { del } from "@vercel/blob";
import { handleUpload } from "@vercel/blob/client";
import matter from "gray-matter";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Lists the videos for the editor. */
export async function GET() {
  const auth = await requireAuth();
  if (!auth.authenticated) return auth.response;

  return NextResponse.json({ success: true, data: getAllVideos() });
}

/**
 * Gives the browser permission to upload one file. The file goes straight to
 * Vercel Blob, because a request to this site can't be bigger than 4.5 MB.
 */
export async function POST(request: NextRequest) {
  try {
    const answer = await handleUpload({
      request,
      body: await request.json(),
      onBeforeGenerateToken: async (pathname) => {
        if (!(await isAuthenticated())) throw new Error("Not logged in");
        if (!/^videos\/[a-z0-9-]+\.(mp4|jpg)$/.test(pathname)) throw new Error("Invalid file name");

        return {
          allowedContentTypes: ["video/mp4", "image/jpeg"],
          maximumSizeInBytes: MAX_VIDEO_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(answer);
  } catch (error) {
    console.error("Error allowing an upload:", error);
    return NextResponse.json({ error: "Upload refused" }, { status: 400 });
  }
}

/** Removes a video from the site, then its files from Vercel Blob. */
export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireAuth();
    if (!auth.authenticated) return auth.response;

    const { slug } = await request.json();
    if (!isValidSlug(slug)) {
      return NextResponse.json({ success: false, error: "Invalid slug" }, { status: 400 });
    }

    const text = await deleteContentFile("video", slug);

    // On your own computer the files stay, because the live site still plays them
    if (text && isLive()) {
      const { src, poster } = matter(text).data;
      try {
        await del([src, poster]);
      } catch (error) {
        console.error("Error deleting video files:", error);
        return NextResponse.json(
          {
            success: false,
            error: "The video is off the site, but its files are still in Vercel Blob. Delete them there.",
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting video:", error);
    return NextResponse.json(
      { success: false, error: "Couldn't delete the video. Try again." },
      { status: 500 }
    );
  }
}
