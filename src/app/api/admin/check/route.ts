import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/admin-auth-server";

// Force dynamic rendering
export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * GET /api/admin/check
 *
 * Checks if user is authenticated by verifying session cookie.
 */
export async function GET() {
  return NextResponse.json({ authenticated: await isAuthenticated() });
}
