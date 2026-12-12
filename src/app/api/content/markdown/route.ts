import { NextRequest, NextResponse } from "next/server";
import { markdownToHtml } from "@/lib/markdown";

export async function POST(request: NextRequest) {
  try {
    const { markdown } = await request.json();

    if (!markdown) {
      return NextResponse.json(
        {
          success: false,
          error: "Markdown content is required",
        },
        { status: 400 }
      );
    }

    const html = await markdownToHtml(markdown);

    return NextResponse.json({
      success: true,
      data: html,
    });
  } catch (error) {
    console.error("Error converting markdown:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to convert markdown",
      },
      { status: 500 }
    );
  }
}
