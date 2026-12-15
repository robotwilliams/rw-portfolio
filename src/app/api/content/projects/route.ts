import { NextResponse } from "next/server";
import { getAllPortfolioProjects } from "@/lib/markdown";

// Always read the content fresh, never from the Next.js cache
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const projects = getAllPortfolioProjects();

    // No caching, so admin edits show up right away
    return NextResponse.json(
      {
        success: true,
        data: projects,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
          "Pragma": "no-cache",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching projects:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch projects",
      },
      { status: 500 }
    );
  }
}
