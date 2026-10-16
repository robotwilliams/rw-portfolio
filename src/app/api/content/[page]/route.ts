import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const ALLOWED = ["home", "about", "work", "contact"];

const noStoreHeaders = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ page: string }> }
) {
  const { page } = await params;

  if (!ALLOWED.includes(page)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = path.join(process.cwd(), "content/pages", `${page}.md`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const file = fs.readFileSync(filePath, "utf8");
    const { content } = matter(file);
    const processed = await remark().use(html).process(content);

    return NextResponse.json(
      { html: processed.toString() },
      { headers: noStoreHeaders }
    );
  } catch (error) {
    console.error(`Error processing ${page}:`, error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
