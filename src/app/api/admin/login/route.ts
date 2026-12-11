import { NextRequest, NextResponse } from "next/server";
import { startSession, verifyCredentials } from "@/lib/admin-auth-server";

// Force dynamic rendering
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * POST /api/admin/login
 *
 * Checks credentials and sets a signed session cookie if valid.
 */
export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    // Require credentials to be set
    if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
      console.error("Admin credentials not configured - ADMIN_USERNAME and ADMIN_PASSWORD must be set");
      return NextResponse.json(
        {
          success: false,
          error: "Server configuration error: Admin credentials not set. Please configure ADMIN_USERNAME and ADMIN_PASSWORD environment variables."
        },
        { status: 500 }
      );
    }

    // Validate credentials
    if (verifyCredentials(username, password)) {
      await startSession();
      return NextResponse.json({ success: true });
    }

    return NextResponse.json(
      { success: false, error: "Invalid credentials" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Login failed" },
      { status: 500 }
    );
  }
}
