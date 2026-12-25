import { requireAuth } from "@/lib/admin-auth-server";
import { isContentType, isLive, saveContentFile } from "@/lib/content-files";
import { isValidSlug } from "@/lib/utils";
import matter from "gray-matter";
import { NextRequest, NextResponse } from "next/server";

// Force dynamic rendering
export const dynamic = "force-dynamic";
export const revalidate = 0;

const refuse = (error: string, status: number) =>
  NextResponse.json({ success: false, error }, { status });

/**
 * POST /api/admin/save-content
 *
 * Saves a markdown file. Requires authentication.
 * The live site commits it to GitHub. In development it goes to disk.
 *
 * Body: {
 *   type: "page" | "project" | "video",
 *   slug: string (filename without .md),
 *   frontmatter: object,
 *   content: string (markdown, can be empty),
 *   isNew: boolean (refuse to replace a file that is already there)
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAuth();
    if (!auth.authenticated) return auth.response;

    const { type, slug, frontmatter, content, isNew } = await request.json();

    if (!isContentType(type)) return refuse("Invalid type", 400);
    if (!isValidSlug(slug)) return refuse("Invalid slug", 400);
    // Every file has a title, so one without it is an editor that failed to load
    if (!frontmatter?.title || typeof content !== "string") return refuse("Missing required fields", 400);

    // Passed in parts, because gray-matter would read settings out of plain text
    const text = matter.stringify({ content }, frontmatter);
    await saveContentFile(type, slug, text, { isNew: isNew === true });

    return NextResponse.json({
      success: true,
      ...(isLive() && { message: "Content saved. Changes will be deployed automatically." }),
    });
  } catch (error) {
    console.error("Error saving content:", error);
    return refuse(error instanceof Error ? error.message : "Failed to save content", 500);
  }
}
