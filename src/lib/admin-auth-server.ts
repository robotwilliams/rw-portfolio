import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/**
 * Server-side Admin Authentication Helper
 *
 * The session cookie holds an expiry time and a signature of it, keyed with
 * ADMIN_PASSWORD. Changing the password signs everyone out.
 */

const SESSION_COOKIE = "admin_session";
const SESSION_SECONDS = 60 * 60 * 24; // 24 hours

// Compares hashes so the time taken reveals nothing about the values
function safeEqual(a: string, b: string): boolean {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}

/**
 * Check a username and password against the environment variables.
 */
export function verifyCredentials(username: unknown, password: unknown): boolean {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;

  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) return false;
  if (typeof username !== "string" || typeof password !== "string") return false;

  const usernameMatches = safeEqual(username, ADMIN_USERNAME);
  const passwordMatches = safeEqual(password, ADMIN_PASSWORD);
  return usernameMatches && passwordMatches;
}

function isValidSession(token: string | undefined): boolean {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret || !token) return false;

  const [expires, signature, ...rest] = token.split(".");
  if (!expires || !signature || rest.length > 0) return false;

  return safeEqual(signature, sign(expires, secret)) && Number(expires) > Date.now();
}

/**
 * Set the signed session cookie. Call only after verifyCredentials passes.
 */
export async function startSession(): Promise<void> {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) throw new Error("ADMIN_PASSWORD is not set");

  const expires = String(Date.now() + SESSION_SECONDS * 1000);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, `${expires}.${sign(expires, secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_SECONDS,
  });
}

/**
 * Check if the current request has a valid session.
 */
export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return isValidSession(cookieStore.get(SESSION_COOKIE)?.value);
}

/**
 * Returns an unauthorized response if the request has no valid session.
 * Use in API routes that require authentication.
 */
export async function requireAuth(): Promise<
  { authenticated: true } | { authenticated: false; response: NextResponse }
> {
  if (await isAuthenticated()) {
    return { authenticated: true };
  }

  return {
    authenticated: false,
    response: NextResponse.json(
      { success: false, error: "Your login has expired. Copy your changes, then reload the page to log in again." },
      { status: 401 }
    ),
  };
}
