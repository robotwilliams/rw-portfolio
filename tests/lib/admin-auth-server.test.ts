/**
 * @jest-environment node
 */
import {
  isAuthenticated,
  requireAuth,
  startSession,
  verifyCredentials,
} from "@/lib/admin-auth-server";

const jar = new Map<string, string>();

jest.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => jar.set(name, value),
  }),
}));

describe("Admin authentication", () => {
  beforeEach(() => {
    jar.clear();
    process.env.ADMIN_USERNAME = "test-user";
    process.env.ADMIN_PASSWORD = "test-password";
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("accepts only the configured credentials", () => {
    expect(verifyCredentials("test-user", "test-password")).toBe(true);
    expect(verifyCredentials("test-user", "wrong")).toBe(false);
    expect(verifyCredentials("wrong", "test-password")).toBe(false);
    expect(verifyCredentials(undefined, undefined)).toBe(false);
  });

  it("rejects all credentials when none are configured", () => {
    delete process.env.ADMIN_PASSWORD;
    expect(verifyCredentials("test-user", "")).toBe(false);
  });

  it("accepts a session it created", async () => {
    await startSession();
    expect(await isAuthenticated()).toBe(true);
    expect(await requireAuth()).toEqual({ authenticated: true });
  });

  it.each(["authenticated", "", "9999999999999", "9999999999999.", "9999999999999.abc"])(
    "rejects the made-up cookie %p",
    async (value) => {
      jar.set("admin_session", value);
      const auth = await requireAuth();
      expect(auth.authenticated).toBe(false);
      if (!auth.authenticated) expect(auth.response.status).toBe(401);
    }
  );

  it("rejects a session with a changed expiry", async () => {
    await startSession();
    const [expires, signature] = jar.get("admin_session")!.split(".");
    jar.set("admin_session", `${Number(expires) + 1}.${signature}`);
    expect(await isAuthenticated()).toBe(false);
  });

  it("rejects an expired session", async () => {
    jest.useFakeTimers();
    await startSession();
    jest.advanceTimersByTime(24 * 60 * 60 * 1000);
    expect(await isAuthenticated()).toBe(false);
  });

  it("rejects a session after the password changes", async () => {
    await startSession();
    process.env.ADMIN_PASSWORD = "new-password";
    expect(await isAuthenticated()).toBe(false);
  });
});
